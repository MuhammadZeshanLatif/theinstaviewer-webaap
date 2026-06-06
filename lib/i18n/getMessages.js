import fs from "node:fs";
import path from "node:path";
import { defaultLocale, isValidLocale } from "./config";

export function getMessages(locale) {
  const filePath = path.join(process.cwd(), "messages", `${locale}.json`);
  // Strip UTF-8 BOM (﻿) that PowerShell sometimes adds to files
  const raw = fs.readFileSync(filePath, "utf-8").replace(/^﻿/, "");
  return JSON.parse(raw);
}

export function resolveLocale(param) {
  return isValidLocale(param) ? param : defaultLocale;
}
