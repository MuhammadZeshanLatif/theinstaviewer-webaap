import fs from "node:fs";
import path from "node:path";
import { defaultLocale, isValidLocale } from "./config";

const MESSAGE_ALIASES = {
  "pt-BR": "pt",
};

export function getMessages(locale) {
  const resolved = isValidLocale(locale) ? locale : defaultLocale;
  const fileKey = MESSAGE_ALIASES[resolved] ?? resolved;
  const filePath = path.join(process.cwd(), "messages", `${fileKey}.json`);
  const raw = fs.readFileSync(filePath, "utf-8").replace(/^\uFEFF/, "");
  return JSON.parse(raw);
}

export function resolveLocale(param) {
  if (param === "pt") return "pt-BR";
  return isValidLocale(param) ? param : defaultLocale;
}
