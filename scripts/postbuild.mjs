import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "out");

function rmDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** Remove Next.js chunk directories for blog posts (folder-style URLs we don't want). */
function cleanBlogPostDirectories(dir) {
  if (!fs.existsSync(dir)) return;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (!entry.isDirectory()) continue;

    const indexInside = path.join(full, "index.html");
    const htmlSibling = path.join(dir, `${entry.name}.html`);

    if (fs.existsSync(htmlSibling)) {
      rmDir(full);
      continue;
    }

    cleanBlogPostDirectories(full);

    if (fs.existsSync(indexInside) && entry.name.endsWith(".html")) {
      rmDir(full);
    }
  }
}

if (!fs.existsSync(OUT)) {
  console.warn("postbuild: out/ not found — skipping");
  process.exit(0);
}

const enIndex = path.join(OUT, "en", "index.html");
const rootIndex = path.join(OUT, "index.html");

if (fs.existsSync(enIndex)) {
  fs.copyFileSync(enIndex, rootIndex);
  console.log("postbuild: copied en/index.html → index.html (root /)");
}

cleanBlogPostDirectories(path.join(OUT, "blog"));
cleanBlogPostDirectories(path.join(OUT, "en", "blog"));

const PT_BR_URL = /theinstaviewer\.com\/pt-br\//gi;
const PT_BR_CANONICAL = "theinstaviewer.com/pt-BR/";

function normalizeExportedUrls(dir) {
  if (!fs.existsSync(dir)) return;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      normalizeExportedUrls(full);
      continue;
    }

    if (!/\.(html|xml)$/i.test(entry.name)) continue;

    const content = fs.readFileSync(full, "utf8");
    const next = content.replace(PT_BR_URL, PT_BR_CANONICAL);
    if (next !== content) {
      fs.writeFileSync(full, next, "utf8");
      console.log(`postbuild: normalized pt-BR URLs in ${path.relative(OUT, full)}`);
    }
  }
}

normalizeExportedUrls(OUT);

const legacyPt = path.join(OUT, "pt");
if (fs.existsSync(legacyPt)) {
  rmDir(legacyPt);
  console.log("postbuild: removed stale out/pt/");
}

for (const locale of ["en", "es", "fr", "de", "it", "ar", "tr", "vi", "pt-BR", "ko"]) {
  const staleViewer = path.join(OUT, locale, "viewer");
  if (fs.existsSync(staleViewer)) {
    rmDir(staleViewer);
  }
}

console.log("postbuild: done");
