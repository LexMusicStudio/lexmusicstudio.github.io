import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = "assets/optimized";
const assetsDir = path.join(root, "assets");
const outputPath = path.join(root, output);
const manifestName = "manifest.json";
const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const assetPath = /^assets\/(?!optimized\/)(?:[\w-]+\/)*[\w.-]+$/;
const generatedPath = /^assets\/optimized\/[a-z0-9-]+\/[a-z0-9-]+-\d+\.webp$/;
const hash = (data) => createHash("sha256").update(data).digest("hex");

async function readSource(source) {
  if (!assetPath.test(source)) throw new Error(`Invalid source path: ${source}`);
  return readFile(path.join(root, source));
}

async function existingOutput() {
  let entries;
  try {
    entries = await readdir(outputPath, { recursive: true, withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
  const previous = JSON.parse(await readFile(path.join(outputPath, manifestName), "utf8"));
  if (previous.schemaVersion !== 1) throw new Error("Unknown image manifest version.");
  const owned = new Set([manifestName]);
  for (const image of previous.images) {
    for (const variant of image.variants) {
      if (generatedPath.test(variant.path)) owned.add(variant.path.slice(output.length + 1));
    }
  }
  const ownedDirs = new Set([...owned].map((file) => path.dirname(file)));
  for (const entry of entries) {
    const parent = entry.parentPath ?? entry.path;
    const relative = path.relative(outputPath, path.join(parent, entry.name)).split(path.sep).join("/");
    if (!(entry.isFile() && owned.has(relative)) && !(entry.isDirectory() && ownedDirs.has(relative))) {
      throw new Error(`Refusing to replace unowned entry: ${relative}`);
    }
  }
  return true;
}

async function optimize(entry, sizes, stage) {
  const { id, source, outputDir, widths, quality, role, cropSource } = entry;
  if (!namePattern.test(id) || !namePattern.test(outputDir) || !Object.hasOwn(sizes, role)
    || !Array.isArray(widths) || !widths.length || widths.some((w) => !Number.isInteger(w) || w < 1)
    || !Number.isInteger(quality) || quality < 1 || quality > 100) {
    throw new Error(`Invalid image configuration: ${id}`);
  }
  const original = await readSource(source);
  const input = cropSource ? await readSource(cropSource) : original;
  const metadata = await sharp(input).metadata();
  const { width, height } = metadata.autoOrient;
  if (!width || !height) throw new Error(`Missing dimensions: ${source}`);
  const candidates = [...new Set(widths.map((w) => Math.min(w, width)))].sort((a, b) => a - b);
  const variants = [];
  for (const candidate of candidates) {
    const { data, info } = await sharp(input).autoOrient()
      .resize({ width: candidate, withoutEnlargement: true })
      .toColourspace("srgb").webp({ quality, effort: 6 }).toBuffer({ resolveWithObject: true });
    // Keep a compact, already suitable full-width WebP to avoid another lossy encode.
    const reuse = !cropSource && metadata.format === "webp" && !metadata.orientation
      && !metadata.hasProfile && candidate === width && input.length <= data.length * 1.12;
    const filename = `${id}-${info.width}.webp`;
    if (!reuse) {
      await mkdir(path.join(stage, outputDir), { recursive: true });
      await writeFile(path.join(stage, outputDir, filename), data);
    }
    variants.push({
      path: reuse ? source : `${output}/${outputDir}/${filename}`,
      width: info.width,
      height: info.height,
      bytes: reuse ? input.length : data.length,
    });
  }
  const fallback = variants.find((variant) => variant.width >= 768) ?? variants.at(-1);
  return {
    id, source, sourceHash: hash(original), sourceBytes: original.length,
    ...(cropSource ? { cropSource, cropHash: hash(input) } : {}),
    width, height, outputDir, role, quality, widths, sizes: sizes[role],
    src: fallback.path,
    srcset: variants.map((variant) => `${variant.path} ${variant.width}w`).join(", "),
    variants,
  };
}

const { sizesByRole, images } = JSON.parse(
  await readFile(new URL("./image-config.json", import.meta.url), "utf8")
);
if (!Array.isArray(images) || !images.length || new Set(images.map(({ id }) => id)).size !== images.length) {
  throw new Error("Configure at least one image, with a unique ID for each.");
}

const lock = path.join(assetsDir, ".image-optimizer-lock");
await mkdir(lock);
try {
  const hasOutput = await existingOutput();
  const stage = await mkdtemp(path.join(lock, "stage-"));
  const entries = [];
  for (const entry of images) entries.push(await optimize(entry, sizesByRole, stage));
  await writeFile(path.join(stage, manifestName), JSON.stringify({
    schemaVersion: 1,
    encoder: { sharp: sharp.versions.sharp, vips: sharp.versions.vips, webp: sharp.versions.webp },
    images: entries,
  }, null, 2) + "\n");

  const backup = path.join(lock, "previous");
  if (hasOutput) await rename(outputPath, backup);
  try {
    await rename(stage, outputPath);
  } catch (error) {
    if (hasOutput) await rename(backup, outputPath);
    throw error;
  }
  console.log(`Prepared ${entries.length} images and ${entries.reduce((n, image) => n + image.variants.length, 0)} variants.`);
} finally {
  // Leave the previous outputs recoverable if rollback itself failed.
  const remaining = await readdir(lock);
  if (remaining.includes("previous")) {
    try {
      await readdir(outputPath);
    } catch (error) {
      throw new Error(`Previous output retained at ${path.join(lock, "previous")}`, { cause: error });
    }
  }
  await rm(lock, { recursive: true, force: true });
}
