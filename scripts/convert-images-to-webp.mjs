import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

const IMAGE_ROOTS = [
  path.join(ROOT, "public"),
  path.join(ROOT, "legacy-site"),
  path.join(ROOT, "imports"),
  path.join(ROOT, "content"),
].filter((dir) => fs.existsSync(dir));

const CONVERTIBLE_EXT = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".bmp",
  ".tif",
  ".tiff",
  ".avif",
]);

const REFERENCE_DIRS = [
  "app",
  "components",
  "lib",
  "public",
  "legacy-site",
  "imports",
  "messages",
  "content",
  "scripts",
];

const REFERENCE_EXT = new Set([
  ".js",
  ".jsx",
  ".mjs",
  ".ts",
  ".tsx",
  ".html",
  ".css",
  ".json",
  ".md",
  ".webmanifest",
]);

const SKIP_DIRS = new Set(["node_modules", ".next", "out", ".git"]);

const FAVICON_PATTERN =
  /(?:^|\/)(?:favicon(?:-\d+x\d+)?|apple-touch-icon|android-chrome(?:-\d+x\d+)?|mstile|safari-pinned-tab)(?:-\d+x\d+)?\.[a-z0-9]+$/i;

/**
 * @param {string} filePath
 */
export function shouldSkipImage(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".webp" || ext === ".svg" || ext === ".ico") return true;
  if (!CONVERTIBLE_EXT.has(ext)) return true;

  const normalized = filePath.split(path.sep).join("/");
  if (FAVICON_PATTERN.test(normalized)) return true;

  return false;
}

/**
 * @param {string} dir
 * @param {string[]} results
 */
export function collectConvertibleImages(dir, results = []) {
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;

    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collectConvertibleImages(full, results);
      continue;
    }

    if (!shouldSkipImage(full)) {
      results.push(full);
    }
  }

  return results;
}

/**
 * @param {string} absPath
 * @returns {[string, string][]}
 */
export function buildReplacementPairs(absPath) {
  const ext = path.extname(absPath);
  const variants = new Set();
  const relRoot = path.relative(ROOT, absPath).split(path.sep).join("/");

  variants.add(relRoot);
  variants.add(`/${relRoot}`);

  const publicRoot = path.join(ROOT, "public");
  if (absPath.startsWith(publicRoot + path.sep)) {
    const pub = path.relative(publicRoot, absPath).split(path.sep).join("/");
    variants.add(pub);
    variants.add(`/${pub}`);
    if (pub.startsWith("assets/")) {
      variants.add(`../${pub}`);
    }
  }

  const legacyRoot = path.join(ROOT, "legacy-site");
  if (absPath.startsWith(legacyRoot + path.sep)) {
    const leg = path.relative(legacyRoot, absPath).split(path.sep).join("/");
    variants.add(leg);
    variants.add(`../${leg}`);
    if (leg.startsWith("assets/")) {
      variants.add(`../${leg}`);
    }
  }

  const pairs = [];
  for (const variant of variants) {
    const webpVariant = `${variant.slice(0, -ext.length)}.webp`;
    pairs.push([variant, webpVariant]);
    const upperExt = ext.toUpperCase();
    if (upperExt !== ext) {
      pairs.push([variant.replace(ext, upperExt), webpVariant]);
    }
  }

  return pairs.sort((a, b) => b[0].length - a[0].length);
}

/**
 * @param {[string, string][]} pairs
 */
export function updateImageReferences(pairs) {
  let filesUpdated = 0;
  let replacements = 0;

  function walkRefs(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;

      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walkRefs(full);
        continue;
      }

      const ext = path.extname(entry.name).toLowerCase();
      if (!REFERENCE_EXT.has(ext) && entry.name !== "site.webmanifest") continue;

      let content = fs.readFileSync(full, "utf8");
      let changed = false;

      for (const [oldRef, newRef] of pairs) {
        if (!content.includes(oldRef)) continue;
        const count = content.split(oldRef).length - 1;
        content = content.split(oldRef).join(newRef);
        replacements += count;
        changed = true;
      }

      if (changed) {
        fs.writeFileSync(full, content, "utf8");
        filesUpdated += 1;
      }
    }
  }

  for (const dir of REFERENCE_DIRS) {
    const full = path.join(ROOT, dir);
    if (fs.existsSync(full)) walkRefs(full);
  }

  return { filesUpdated, replacements };
}

/**
 * @param {string} inputPath
 */
export async function convertImageFileToWebp(inputPath) {
  const ext = path.extname(inputPath);
  const outputPath = `${inputPath.slice(0, -ext.length)}.webp`;
  const tmpPath = `${outputPath}.tmp`;

  await sharp(inputPath).webp({ quality: 82, effort: 4 }).toFile(tmpPath);
  fs.renameSync(tmpPath, outputPath);
  fs.unlinkSync(inputPath);

  return outputPath;
}

/**
 * Convert every non-WebP raster image under public/, legacy-site/, imports/, content/.
 * Deletes originals after a successful conversion and updates code/HTML references.
 *
 * @param {{ roots?: string[], dryRun?: boolean }} [options]
 */
export async function convertProjectImagesToWebp(options = {}) {
  const roots = options.roots?.length
    ? options.roots.map((dir) => path.resolve(ROOT, dir))
    : IMAGE_ROOTS;

  const images = [];
  for (const root of roots) {
    collectConvertibleImages(root, images);
  }

  images.sort();

  if (images.length === 0) {
    return { converted: 0, filesUpdated: 0, replacements: 0 };
  }

  if (options.dryRun) {
    return {
      converted: 0,
      filesUpdated: 0,
      replacements: 0,
      pending: images.map((file) => path.relative(ROOT, file)),
    };
  }

  let converted = 0;
  let filesUpdated = 0;
  let replacements = 0;

  for (const imagePath of images) {
    const pairs = buildReplacementPairs(imagePath);
    const webpPath = await convertImageFileToWebp(imagePath);
    const refResult = updateImageReferences(pairs);

    converted += 1;
    filesUpdated += refResult.filesUpdated;
    replacements += refResult.replacements;

    console.log(
      `convert-images: ${path.relative(ROOT, webpPath)} (refs: ${refResult.filesUpdated} files)`,
    );
  }

  return { converted, filesUpdated, replacements };
}

const watchTimers = new Map();

function scheduleWatchConversion(filePath) {
  const existing = watchTimers.get(filePath);
  if (existing) clearTimeout(existing);

  watchTimers.set(
    filePath,
    setTimeout(async () => {
      watchTimers.delete(filePath);

      if (!fs.existsSync(filePath) || shouldSkipImage(filePath)) return;

      try {
        const pairs = buildReplacementPairs(filePath);
        const webpPath = await convertImageFileToWebp(filePath);
        const refResult = updateImageReferences(pairs);
        console.log(
          `convert-images: [watch] ${path.relative(ROOT, webpPath)} (refs: ${refResult.filesUpdated} files)`,
        );
      } catch (error) {
        console.error(
          `convert-images: [watch] failed for ${path.relative(ROOT, filePath)}:`,
          error.message,
        );
      }
    }, 400),
  );
}

export function watchProjectImages() {
  console.log("convert-images: watching for new raster images...");

  for (const root of IMAGE_ROOTS) {
    fs.watch(root, { recursive: true }, (_event, filename) => {
      if (!filename) return;
      const full = path.join(root, filename);
      if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return;
      if (shouldSkipImage(full)) return;
      scheduleWatchConversion(full);
    });
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCli) {
  const watch = process.argv.includes("--watch");
  const dryRun = process.argv.includes("--dry-run");

  if (watch) {
    watchProjectImages();
  } else {
    convertProjectImagesToWebp({ dryRun })
      .then((result) => {
        if (dryRun) {
          console.log(`convert-images: dry-run (${result.pending?.length || 0} images)`);
          for (const file of result.pending || []) {
            console.log(`  - ${file}`);
          }
          return;
        }
        console.log(
          `convert-images: done (${result.converted} images, ${result.filesUpdated} files updated)`,
        );
      })
      .catch((error) => {
        console.error(error);
        process.exit(1);
      });
  }
}
