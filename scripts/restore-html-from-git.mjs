import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import git from "isomorphic-git";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Project root (its git repo holds the bundled ./legacy-site HTML)
const ROOT = path.join(__dirname, "..");

function collectEmptyHtmlFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".next") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectEmptyHtmlFiles(full, files);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      if (fs.statSync(full).size === 0) {
        files.push(path.relative(ROOT, full).replace(/\\/g, "/"));
      }
    }
  }
  return files;
}

const filepaths = collectEmptyHtmlFiles(ROOT);

if (filepaths.length === 0) {
  console.log("No empty HTML files to restore.");
  process.exit(0);
}

await git.checkout({
  fs,
  dir: ROOT,
  ref: "HEAD",
  force: true,
  filepaths,
});

console.log(`Restored ${filepaths.length} HTML file(s) from HEAD.`);
