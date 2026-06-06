import fs from "node:fs";
import path from "node:path";
import { normalizeHomeHtml } from "./htmlTransforms";

function readSection(name) {
  const sectionPath = path.join(process.cwd(), "content", "home", `${name}.html`);
  return normalizeHomeHtml(fs.readFileSync(sectionPath, "utf-8"));
}

export function getHomeSections() {
  return {
    header: readSection("header"),
    hero: readSection("hero"),
    tool: readSection("tool"),
    other: readSection("other"),
    faq: readSection("faq"),
    cta: readSection("cta"),
    footer: readSection("footer"),
    overlays: readSection("overlays"),
    schema: fs.readFileSync(path.join(process.cwd(), "content", "home", "schema.jsonld"), "utf-8"),
  };
}
