import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stripNonGoogleAds } from "../lib/stripNonGoogleAds.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Bundled static HTML now lives inside the project at ./legacy-site
const ROOT = path.join(__dirname, "..", "legacy-site");

const MARKER = /atOptions|bowlingprosperhalfbrother|atob\("PHN|groleegni|gizokraijaw|nap5k\.com\/tag/;

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "nextjstheinstaviewer") {
        continue;
      }
      walk(full, files);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(full);
    }
  }
  return files;
}

let updated = 0;

for (const file of walk(ROOT)) {
  const raw = fs.readFileSync(file, "utf-8");
  const next = stripNonGoogleAds(raw);

  if (!MARKER.test(raw) && next === raw) {
    continue;
  }
  if (next !== raw) {
    fs.writeFileSync(file, next, "utf-8");
    updated += 1;
    console.log("updated:", path.relative(ROOT, file));
  }
}

console.log(`Done. ${updated} file(s) updated.`);
