/**
 * Incremental SFTP deploy: upload only new/changed/missing files, delete only removed ones.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import SftpClient from "ssh2-sftp-client";

const LOCAL_DIR = process.env.DEPLOY_LOCAL_DIR || "out";
const REMOTE_DIR = process.env.DEPLOY_REMOTE_DIR || "/home/theins20/public_html";
const MANIFEST_NAME = ".deploy-manifest.json";
const HOST = process.env.DEPLOY_HOST;
const PORT = Number(process.env.DEPLOY_PORT || 22);
const USER = process.env.DEPLOY_USER || "theins20";
function resolveKeyPath(raw) {
  const value = raw || `${process.env.HOME}/.ssh/deploy_key`;
  if (value.startsWith("~/")) {
    return path.join(process.env.HOME || "", value.slice(2));
  }
  return value;
}

const KEY_PATH = resolveKeyPath(process.env.DEPLOY_KEY_PATH);
const CONCURRENCY = Number(process.env.DEPLOY_CONCURRENCY || 6);
const FORCE_FULL = process.env.DEPLOY_FORCE_FULL === "1";

function md5File(filePath) {
  const hash = crypto.createHash("md5");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

function walkLocalFiles(rootDir) {
  const files = new Map();

  function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.isFile()) continue;

      const rel = path.relative(rootDir, full).split(path.sep).join("/");
      files.set(rel, {
        localPath: full,
        size: fs.statSync(full).size,
        hash: md5File(full),
      });
    }
  }

  walk(rootDir);
  return files;
}

async function listRemoteFiles(sftp, remoteRoot) {
  const files = new Set();

  async function walk(remotePath, prefix = "") {
    let items;
    try {
      items = await sftp.list(remotePath);
    } catch (err) {
      if (err.code === "ENOENT" || err.message?.includes("No such file")) return;
      throw err;
    }

    for (const item of items) {
      if (item.name === "." || item.name === "..") continue;
      if (item.name === MANIFEST_NAME) continue;

      const rel = prefix ? `${prefix}/${item.name}` : item.name;
      const fullRemote = `${remoteRoot}/${rel}`.replace(/\/+/g, "/");

      if (item.type === "d") {
        await walk(fullRemote, rel);
      } else if (item.type === "-" || item.type === "l") {
        files.add(rel);
      }
    }
  }

  await walk(remoteRoot);
  return files;
}

async function readRemoteManifest(sftp) {
  const manifestPath = `${REMOTE_DIR}/${MANIFEST_NAME}`.replace(/\/+/g, "/");
  try {
    const buf = await sftp.get(manifestPath);
    return JSON.parse(buf.toString("utf8"));
  } catch {
    return null;
  }
}

async function remotePathStat(sftp, remotePath) {
  try {
    return await sftp.stat(remotePath);
  } catch {
    return null;
  }
}

async function clearBlockingDirectory(sftp, remoteFilePath) {
  const stat = await remotePathStat(sftp, remoteFilePath);
  if (stat?.isDirectory) {
    console.log(`  remove blocking directory: ${remoteFilePath}`);
    await sftp.rmdir(remoteFilePath, true);
  }
}

async function ensureRemoteDir(sftp, remotePath) {
  const dir = path.posix.dirname(remotePath);
  if (dir === "." || dir === "/") return;
  try {
    await sftp.mkdir(dir, true);
  } catch {
    /* exists */
  }
}

async function uploadFile(sftp, localPath, remotePath) {
  await clearBlockingDirectory(sftp, remotePath);
  await ensureRemoteDir(sftp, remotePath);
  await sftp.fastPut(localPath, remotePath, { mode: 0o644 });
}

async function runPool(items, worker, concurrency) {
  let index = 0;
  async function next() {
    while (index < items.length) {
      const i = index++;
      await worker(items[i]);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => next()));
}

async function main() {
  if (!HOST) {
    console.error("DEPLOY_HOST is required");
    process.exit(1);
  }
  if (!fs.existsSync(LOCAL_DIR)) {
    console.error(`Local directory not found: ${LOCAL_DIR}`);
    process.exit(1);
  }
  if (!fs.existsSync(KEY_PATH)) {
    console.error(`SSH key not found: ${KEY_PATH}`);
    process.exit(1);
  }

  const localFiles = walkLocalFiles(LOCAL_DIR);
  console.log(`Local build: ${localFiles.size} files in ${LOCAL_DIR}/`);

  const sftp = new SftpClient();
  await sftp.connect({
    host: HOST,
    port: PORT,
    username: USER,
    privateKey: fs.readFileSync(KEY_PATH, "utf8"),
    readyTimeout: 30000,
  });

  try {
    await sftp.mkdir(REMOTE_DIR, true);

    const remoteManifest = FORCE_FULL ? null : await readRemoteManifest(sftp);
    const remoteFiles = await listRemoteFiles(sftp, REMOTE_DIR);

    const missingOnServer = [...localFiles.keys()].filter((rel) => !remoteFiles.has(rel));
    console.log(
      remoteManifest
        ? `Remote manifest: ${Object.keys(remoteManifest.files || {}).length} tracked files`
        : "Remote manifest: none (first sync or legacy deploy)",
    );
    console.log(`Remote files on disk: ${remoteFiles.size}`);
    console.log(`Missing on server (need upload): ${missingOnServer.length}`);

    const toUpload = [];
    for (const [rel, local] of localFiles) {
      if (FORCE_FULL || !remoteFiles.has(rel)) {
        toUpload.push({ rel, reason: remoteFiles.has(rel) ? "forced" : "missing-on-server" });
        continue;
      }

      const prevHash = remoteManifest?.files?.[rel];
      if (!prevHash) {
        toUpload.push({ rel, reason: "new" });
        continue;
      }
      if (prevHash !== local.hash) {
        toUpload.push({ rel, reason: "changed" });
      }
    }

    const toDelete = [];
    for (const rel of remoteFiles) {
      if (!localFiles.has(rel)) {
        toDelete.push(rel);
      }
    }

    console.log(`Upload: ${toUpload.length} file(s)`);
    console.log(`Delete: ${toDelete.length} file(s)`);

    if (toUpload.length === 0 && toDelete.length === 0) {
      console.log("Nothing to sync — site is up to date.");
      return;
    }

    await runPool(
      toUpload,
      async ({ rel, reason }) => {
        const local = localFiles.get(rel);
        const remotePath = `${REMOTE_DIR}/${rel}`.replace(/\/+/g, "/");
        console.log(`  ↑ ${rel} (${reason})`);
        await uploadFile(sftp, local.localPath, remotePath);
      },
      CONCURRENCY,
    );

    toDelete.sort((a, b) => b.split("/").length - a.split("/").length);
    for (const rel of toDelete) {
      const remotePath = `${REMOTE_DIR}/${rel}`.replace(/\/+/g, "/");
      console.log(`  ✕ ${rel}`);
      try {
        await sftp.delete(remotePath);
      } catch (err) {
        console.warn(`    skip delete (${err.message})`);
      }
    }

    const localDirs = new Set();
    for (const rel of localFiles.keys()) {
      const parts = rel.split("/");
      for (let i = 1; i < parts.length; i++) {
        localDirs.add(parts.slice(0, i).join("/"));
      }
    }

    const remoteDirs = new Set();
    for (const rel of remoteFiles) {
      const parts = rel.split("/");
      for (let i = 1; i < parts.length; i++) {
        remoteDirs.add(parts.slice(0, i).join("/"));
      }
    }

    for (const dir of [...remoteDirs]
      .filter((d) => !localDirs.has(d))
      .sort((a, b) => b.split("/").length - a.split("/").length)) {
      const remotePath = `${REMOTE_DIR}/${dir}`.replace(/\/+/g, "/");
      try {
        const listing = await sftp.list(remotePath);
        const hasEntries = listing.some((e) => e.name !== "." && e.name !== "..");
        if (!hasEntries) {
          console.log(`  ✕ empty dir ${dir}/`);
          await sftp.rmdir(remotePath, false);
        }
      } catch {
        /* gone or not empty */
      }
    }

    const newManifest = {
      updatedAt: new Date().toISOString(),
      files: Object.fromEntries([...localFiles].map(([rel, f]) => [rel, f.hash])),
    };
    const manifestLocal = path.join(LOCAL_DIR, MANIFEST_NAME);
    fs.writeFileSync(manifestLocal, JSON.stringify(newManifest, null, 2));
    const manifestRemote = `${REMOTE_DIR}/${MANIFEST_NAME}`.replace(/\/+/g, "/");
    await sftp.fastPut(manifestLocal, manifestRemote, { mode: 0o644 });
    fs.unlinkSync(manifestLocal);

    console.log("Deploy complete (incremental).");
  } finally {
    sftp.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
