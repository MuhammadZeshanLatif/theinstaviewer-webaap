import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("out");
const HTML = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory() && entry.name === "components") continue;
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith(".html")) HTML.push(full);
  }
}

function targetExists(urlPath) {
  const decoded = decodeURIComponent(urlPath.split(/[?#]/, 1)[0]);
  const clean = new URL(decoded, "https://theinstaviewer.com").pathname;
  if (clean === "/") return fs.existsSync(path.join(ROOT, "index.html"));
  const relative = clean.replace(/^\/+/, "");
  const exact = path.join(ROOT, relative);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) return true;
  return fs.existsSync(path.join(exact, "index.html"));
}

if (!fs.existsSync(ROOT)) {
  console.error("Missing out/. Run npm run build first.");
  process.exit(1);
}

walk(ROOT);
const failures = new Map();

for (const file of HTML) {
  const html = fs.readFileSync(file, "utf8");
  for (const match of html.matchAll(/\bhref=["']([^"']+)["']/gi)) {
    const href = match[1];
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    if (/^\/(?:_next|api|admin|assets|components)(?:\/|$)/.test(href)) continue;
    if (targetExists(href)) continue;

    const source = `/${path.relative(ROOT, file).replaceAll("\\", "/")}`;
    if (!failures.has(href)) failures.set(href, new Set());
    failures.get(href).add(source);
  }
}

if (failures.size) {
  console.error(`Found ${failures.size} unresolved internal link target(s):`);
  for (const [href, sources] of [...failures].sort()) {
    console.error(`\n${href}`);
    for (const source of [...sources].slice(0, 5)) console.error(`  <- ${source}`);
    if (sources.size > 5) console.error(`  ...and ${sources.size - 5} more`);
  }
  process.exit(1);
}

console.log(`Internal-link audit passed across ${HTML.length} HTML files.`);
