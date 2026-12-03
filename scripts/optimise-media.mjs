import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import {
  imageExtensions,
  supportedExtensions,
  videoExtensions,
} from "./media-formats.mjs";

const execFile = promisify(execFileCallback);
const root = process.cwd();
const publicRoot = path.join(root, "public");
const generatedRoot = path.join(publicRoot, "media-optimized");
const manifestPath = path.join(root, "media-manifest.json");
const excludedDirectories = new Set([
  ".git",
  ".next",
  ".turbo",
  ".vercel",
  ".cache",
  "build",
  "coverage",
  "dist",
  "media-optimized",
  "node_modules",
  "out",
]);
const sourceExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".css"]);
const maxImageDimension = 2400;
const imageQuality = 82;
const videoCrf = 26;
const argumentsList = process.argv.slice(2);
const allowedArguments = new Set([
  "--full",
  "--rescan",
  "--images",
  "--videos",
  "--check",
  "--report",
]);
const unknownArguments = argumentsList.filter(
  (argument) => !allowedArguments.has(argument),
);
if (unknownArguments.length > 0) {
  throw new Error(
    `Unknown media command option(s): ${unknownArguments.join(", ")}`,
  );
}
const forceFull = argumentsList.some((argument) =>
  ["--full", "--rescan"].includes(argument),
);
const imageOnly = argumentsList.includes("--images");
const videoOnly = argumentsList.includes("--videos");
const reportOnly = argumentsList.includes("--report");
if (imageOnly && videoOnly) {
  throw new Error("Choose either --images or --videos, not both.");
}
if (
  reportOnly &&
  argumentsList.some((argument) => argument !== "--report")
) {
  throw new Error("--report cannot be combined with other options.");
}
if (
  forceFull &&
  argumentsList.some((argument) => !["--full", "--rescan"].includes(argument))
) {
  throw new Error("--full cannot be combined with other options.");
}

function isSelectedMedia(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return (
    (!imageOnly && !videoOnly) ||
    (imageOnly && imageExtensions.has(extension)) ||
    (videoOnly && videoExtensions.has(extension))
  );
}

function isExcludedDirectory(name) {
  return (
    excludedDirectories.has(name.toLowerCase()) ||
    /backup/i.test(name)
  );
}

async function walk(directory, predicate = () => true) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const found = [];

  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!isExcludedDirectory(entry.name)) {
        found.push(...(await walk(absolutePath, predicate)));
      }
    } else if (entry.isFile() && predicate(absolutePath)) {
      found.push(absolutePath);
    }
  }

  return found;
}

async function walkGeneratedMedia(directory) {
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    const found = [];
    for (const entry of entries) {
      const absolutePath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        found.push(...(await walkGeneratedMedia(absolutePath)));
      } else if (
        entry.isFile() &&
        supportedExtensions.has(path.extname(absolutePath).toLowerCase())
      ) {
        found.push(absolutePath);
      }
    }
    return found;
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function hashFile(filePath) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(filePath)) hash.update(chunk);
  return hash.digest("hex");
}

async function isCommandAvailable(command) {
  try {
    await execFile(command, ["-version"]);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

function getFormat(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  if (extension === ".jpg" || extension === ".jpeg") return "jpeg";
  if (extension === ".svg") return "svg";
  if (extension === ".ico") return "ico";
  return extension.slice(1);
}

function getPublicRelativePath(filePath) {
  const relativePath = path.relative(publicRoot, filePath);
  return relativePath.startsWith("..") ? null : relativePath;
}

function getImageOutputPath(relativePath) {
  const parsed = path.parse(relativePath);
  return path.join(
    generatedRoot,
    parsed.dir,
    `${parsed.name}${parsed.ext.toLowerCase()}.webp`,
  );
}

function getVideoOutputPath(relativePath) {
  const parsed = path.parse(relativePath);
  return path.join(
    generatedRoot,
    parsed.dir,
    `${parsed.base}.optimized.mp4`,
  );
}

function getPosterPath(relativePath) {
  const parsed = path.parse(relativePath);
  return path.join(
    generatedRoot,
    "posters",
    parsed.dir,
    `${parsed.name}.jpg`,
  );
}

function toProjectPath(absolutePath) {
  return path.relative(root, absolutePath).split(path.sep).join("/");
}

function toPublicUrl(projectPath) {
  return `/${encodeURI(projectPath.replace(/^public\//, ""))}`;
}

function dimensionsFromMetadata(metadata) {
  let width = metadata.width ?? null;
  let height = metadata.height ?? null;
  if ([5, 6, 7, 8].includes(metadata.orientation ?? 0)) {
    [width, height] = [height, width];
  }
  return width && height ? { width, height } : null;
}

async function readImageMetadata(filePath) {
  if (path.extname(filePath).toLowerCase() === ".ico") {
    const header = Buffer.alloc(22);
    const file = await fs.open(filePath, "r");
    try {
      await file.read(header, 0, header.length, 0);
    } finally {
      await file.close();
    }
    if (header.readUInt16LE(0) !== 0 || header.readUInt16LE(2) !== 1) {
      return { dimensions: null, frames: null };
    }
    return {
      dimensions: {
        width: header[6] || 256,
        height: header[7] || 256,
      },
      frames: null,
    };
  }

  try {
    const metadata = await sharp(filePath, { animated: true }).metadata();
    return {
      dimensions: dimensionsFromMetadata(metadata),
      frames: metadata.pages && metadata.pages > 1 ? metadata.pages : null,
    };
  } catch (error) {
    if (path.extname(filePath).toLowerCase() !== ".svg") throw error;

    const svg = await fs.readFile(filePath, "utf8");
    const viewBox = svg.match(/\bviewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
    const width = svg.match(/\bwidth=["']([\d.]+)(?:px)?["']/i);
    const height = svg.match(/\bheight=["']([\d.]+)(?:px)?["']/i);
    const dimensions = width && height
      ? { width: Number(width[1]), height: Number(height[1]) }
      : viewBox
        ? { width: Number(viewBox[1]), height: Number(viewBox[2]) }
        : null;
    return { dimensions, frames: null };
  }
}

async function readVideoMetadata(filePath) {
  const { stdout } = await execFile("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "stream=codec_type,codec_name,width,height,duration",
    "-show_entries",
    "format=duration",
    "-of",
    "json",
    filePath,
  ]);
  const probe = JSON.parse(stdout);
  const video = probe.streams?.find((stream) => stream.codec_type === "video");
  const audio = probe.streams?.find((stream) => stream.codec_type === "audio");
  if (!video) throw new Error("No video stream found");
  const duration = Number(video.duration ?? probe.format?.duration);

  return {
    dimensions: video.width && video.height
      ? { width: video.width, height: video.height }
      : null,
    durationSeconds: Number.isFinite(duration) ? Number(duration.toFixed(3)) : null,
    videoCodec: video.codec_name ?? null,
    audioCodec: audio?.codec_name ?? null,
  };
}

async function readPreviousManifest() {
  try {
    const contents = await fs.readFile(manifestPath, "utf8");
    const manifest = JSON.parse(contents);
    if (manifest.version !== 1 || !Array.isArray(manifest.files)) {
      throw new Error("Unsupported media manifest format");
    }
    return manifest;
  } catch (error) {
    if (error.code === "ENOENT") return { version: 1, files: [] };
    throw error;
  }
}

async function ensureParentDirectory(filePath) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
}

async function createImageDerivative(sourcePath, outputPath, animated) {
  await ensureParentDirectory(outputPath);
  const temporaryPath = `${outputPath}.tmp-${process.pid}`;
  try {
    let pipeline = sharp(sourcePath, { animated });
    pipeline = pipeline
      .rotate()
      .resize({
        width: maxImageDimension,
        height: maxImageDimension,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: imageQuality, effort: 5 });
    await pipeline.toFile(temporaryPath);
    const outputSize = (await fs.stat(temporaryPath)).size;
    const inputSize = (await fs.stat(sourcePath)).size;
    if (outputSize >= inputSize) {
      return { smaller: false, outputSize };
    }
    await fs.rename(temporaryPath, outputPath);
    const metadata = await sharp(outputPath, { animated: true }).metadata();
    return {
      smaller: true,
      outputSize,
      dimensions: dimensionsFromMetadata(metadata),
    };
  } finally {
    await fs.rm(temporaryPath, { force: true });
  }
}

async function createVideoDerivative(sourcePath, outputPath) {
  await ensureParentDirectory(outputPath);
  const temporaryPath = `${outputPath}.tmp-${process.pid}.mp4`;
  try {
    await execFile("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-nostdin",
      "-y",
      "-i",
      sourcePath,
      "-map",
      "0:v:0",
      "-map",
      "0:a?",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      String(videoCrf),
      "-vf",
      "scale=w='min(1920,iw)':h='min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-map_metadata",
      "0",
      "-movflags",
      "+faststart",
      temporaryPath,
    ]);
    const outputSize = (await fs.stat(temporaryPath)).size;
    const inputSize = (await fs.stat(sourcePath)).size;
    if (outputSize >= inputSize) {
      return { smaller: false, outputSize };
    }
    await fs.rename(temporaryPath, outputPath);
    return { smaller: true, outputSize };
  } finally {
    await fs.rm(temporaryPath, { force: true });
  }
}

async function createPoster(sourcePath, posterPath, shouldRefresh) {
  if (!shouldRefresh) {
    try {
      return (await fs.stat(posterPath)).size;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  await ensureParentDirectory(posterPath);
  const temporaryPath = `${posterPath}.tmp-${process.pid}.jpg`;
  try {
    await execFile("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-nostdin",
      "-y",
      "-ss",
      "0.5",
      "-i",
      sourcePath,
      "-frames:v",
      "1",
      "-vf",
      "scale=w='min(960,iw)':h=-2",
      "-q:v",
      "3",
      temporaryPath,
    ]);
    await fs.rename(temporaryPath, posterPath);
    return (await fs.stat(posterPath)).size;
  } finally {
    await fs.rm(temporaryPath, { force: true });
  }
}

function carryPreviousResult(current, previous) {
  return {
    ...current,
    optimizationStatus: previous.optimizationStatus,
    optimizationReason: previous.optimizationReason ?? null,
    outputPath: previous.outputPath ?? null,
    optimizedSize: previous.outputPath ? previous.optimizedSize : null,
    optimizedDimensions: previous.optimizedDimensions ?? null,
    posterPath: previous.posterPath ?? null,
    posterSize: previous.posterSize ?? null,
    reused: true,
  };
}

async function processMedia(filePath, previous, renameSource, videoToolsAvailable) {
  const stat = await fs.stat(filePath);
  const relativePath = toProjectPath(filePath);
  const publicRelativePath = getPublicRelativePath(filePath);
  const extension = path.extname(filePath).toLowerCase();
  const sha256 = await hashFile(filePath);
  const previousIsCurrent = previous &&
    !["missing", "renamed"].includes(previous.optimizationStatus);
  const current = {
    path: relativePath,
    format: getFormat(filePath),
    changeType: previousIsCurrent
      ? previous.sha256 === sha256
        ? "unchanged"
        : "modified"
      : renameSource
        ? "renamed"
        : "new",
    ...(previousIsCurrent && previous.sha256 !== sha256
      ? { previousSha256: previous.sha256 }
      : {}),
    originalSize: stat.size,
    optimizedSize: null,
    dimensions: null,
    optimizedDimensions: null,
    durationSeconds: null,
    videoCodec: null,
    audioCodec: null,
    optimizationStatus: "pending",
    optimizationReason: null,
    outputPath: null,
    posterPath: null,
    posterSize: null,
    sha256,
  };

  if (imageExtensions.has(extension) || extension === ".svg" || extension === ".ico") {
    try {
      const metadata = await readImageMetadata(filePath);
      current.dimensions = metadata.dimensions;
      current.frames = metadata.frames;
    } catch (error) {
      current.optimizationStatus = "unreadable";
      current.optimizationReason = error.message;
      return current;
    }
  } else if (videoExtensions.has(extension)) {
    if (!videoToolsAvailable) {
      current.optimizationStatus = "skipped-tools-unavailable";
      current.optimizationReason =
        "Video optimization requires both ffprobe and ffmpeg; the original video is retained.";
      return current;
    }
    try {
      Object.assign(current, await readVideoMetadata(filePath));
    } catch (error) {
      current.optimizationStatus = "unreadable";
      current.optimizationReason = error.message;
      return current;
    }
  }

  const reusableStatuses = new Set([
    "optimized",
    "not-smaller",
    "skipped-icon",
    "skipped-vector",
    "skipped-non-public",
  ]);
  if (
    previous &&
    previous.sha256 === current.sha256 &&
    !forceFull &&
    previous.optimizationStatus !== "renamed" &&
    previous.optimizationStatus !== "missing" &&
    reusableStatuses.has(previous.optimizationStatus)
  ) {
    const previousOutputPath = previous.outputPath
      ? path.join(root, previous.outputPath)
      : null;
    const previousPosterPath = previous.posterPath
      ? path.join(root, previous.posterPath)
      : null;
    const outputExists = previousOutputPath
      ? await fs.access(previousOutputPath).then(() => true, () => false)
      : false;
    const posterExists = previousPosterPath
      ? await fs.access(previousPosterPath).then(() => true, () => false)
      : !videoExtensions.has(extension);

    if ((!previous.outputPath || outputExists) && posterExists) {
      return carryPreviousResult(current, previous);
    }
  }

  if (extension === ".ico") {
    current.optimizationStatus = "skipped-icon";
    current.optimizationReason = "ICO is retained for browser icon compatibility.";
    return current;
  }

  if (!publicRelativePath) {
    current.optimizationStatus = "skipped-non-public";
    current.optimizationReason = "Only files served from public/ can be safely remapped.";
    return current;
  }

  if (extension === ".svg") {
    current.optimizationStatus = "skipped-vector";
    current.optimizationReason = "SVG is already a scalable vector format.";
    return current;
  }
  if (!imageExtensions.has(extension) && !videoExtensions.has(extension)) {
    current.optimizationStatus = "unsupported";
    current.optimizationReason = "No safe conversion is configured for this format.";
    return current;
  }

  const sourceOutputPath = imageExtensions.has(extension)
    ? getImageOutputPath(publicRelativePath)
    : getVideoOutputPath(publicRelativePath);
  const outputProjectPath = toProjectPath(sourceOutputPath);
  const posterOutputPath = videoExtensions.has(extension)
    ? getPosterPath(publicRelativePath)
    : null;
  const posterProjectPath = posterOutputPath ? toProjectPath(posterOutputPath) : null;

  try {
    let derivative;
    if (renameSource?.outputPath && !forceFull) {
      const previousOutputPath = path.join(root, renameSource.outputPath);
      try {
        await fs.access(previousOutputPath);
        await ensureParentDirectory(sourceOutputPath);
        await fs.copyFile(previousOutputPath, sourceOutputPath);
        derivative = {
          smaller: true,
          outputSize: (await fs.stat(sourceOutputPath)).size,
          dimensions: renameSource.optimizedDimensions ?? current.dimensions,
        };
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }

    if (!derivative) {
      derivative = imageExtensions.has(extension)
        ? await createImageDerivative(
            filePath,
            sourceOutputPath,
            Boolean(current.frames && current.frames > 1),
          )
        : await createVideoDerivative(filePath, sourceOutputPath);
    }

    if (derivative.smaller) {
      current.outputPath = outputProjectPath;
      current.optimizedSize = derivative.outputSize;
      current.optimizedDimensions = derivative.dimensions ?? current.dimensions;
      current.optimizationStatus = "optimized";
    } else {
      current.optimizationStatus = "not-smaller";
      current.optimizationReason = "The generated file was not smaller; the source remains in use.";
    }

    if (posterOutputPath) {
      current.posterSize = await createPoster(
        filePath,
        posterOutputPath,
        forceFull || !previous || previous.sha256 !== current.sha256,
      );
      current.posterPath = posterProjectPath;
    }
  } catch (error) {
    current.optimizationStatus = "failed";
    current.optimizationReason = error.message;
  }

  return current;
}

async function updateReferences(currentFiles, previousByPath, renamedPaths) {
  const replacements = new Map();
  const optimizedUrls = new Set();
  const currentByPath = new Map(currentFiles.map((file) => [file.path, file]));

  for (const file of currentFiles) {
    const sourceUrl = toPublicUrl(file.path);
    const outputUrl = file.outputPath
      ? toPublicUrl(file.outputPath)
      : sourceUrl;
    replacements.set(sourceUrl, outputUrl);
    replacements.set(decodeURI(sourceUrl), outputUrl);
    if (file.outputPath) optimizedUrls.add(outputUrl);

    const previousOutput = previousByPath.get(file.path)?.outputPath;
    if (previousOutput) {
      const previousOutputUrl = toPublicUrl(previousOutput);
      replacements.set(previousOutputUrl, outputUrl);
      replacements.set(decodeURI(previousOutputUrl), outputUrl);
    }
  }

  for (const [oldPath, newPath] of renamedPaths) {
    const renamedFile = currentByPath.get(newPath);
    if (!renamedFile) continue;
    const newUrl = renamedFile.outputPath
      ? toPublicUrl(renamedFile.outputPath)
      : toPublicUrl(newPath);
    replacements.set(toPublicUrl(oldPath), newUrl);
    replacements.set(decodeURI(toPublicUrl(oldPath)), newUrl);
    const oldOutput = previousByPath.get(oldPath)?.outputPath;
    if (oldOutput) {
      const oldOutputUrl = toPublicUrl(oldOutput);
      replacements.set(oldOutputUrl, newUrl);
      replacements.set(decodeURI(oldOutputUrl), newUrl);
    }
  }

  const appSourceFiles = [];
  for (const directory of ["app", "components", "content"]) {
    const absoluteDirectory = path.join(root, directory);
    try {
      appSourceFiles.push(
        ...(await walk(absoluteDirectory, (filePath) =>
          sourceExtensions.has(path.extname(filePath).toLowerCase()),
        )),
      );
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }

  let updatedReferences = 0;
  const urlLiteral = /(["'])(\/[^"'\\]*)\1/g;
  for (const filePath of appSourceFiles) {
    let source = await fs.readFile(filePath, "utf8");
    const original = source;
    source = source.replace(urlLiteral, (literal, quote, value) => {
      const replacement = replacements.get(value);
      if (replacement && replacement !== value) {
        updatedReferences += 1;
        return `${quote}${replacement}${quote}`;
      }
      if (value.startsWith("/media-optimized/")) {
        const canonicalUrl = [...optimizedUrls].find((url) => value.includes(url));
        if (canonicalUrl && canonicalUrl !== value) {
          updatedReferences += 1;
          return `${quote}${canonicalUrl}${quote}`;
        }
      }
      return literal;
    });
    if (source !== original) {
      await fs.writeFile(filePath, source);
    }
  }

  return updatedReferences;
}

function formatBytes(bytes) {
  if (bytes === null || bytes === undefined) return "n/a";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KiB", "MiB", "GiB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(2)} ${units[unitIndex]}`;
}

async function printSummary(
  currentFiles,
  changedCount,
  reusedCount,
  referenceUpdates,
  includeGenerated = false,
) {
  const images = currentFiles.filter(
    (file) => !videoExtensions.has(path.extname(file.path).toLowerCase()),
  );
  const videos = currentFiles.filter((file) =>
    videoExtensions.has(path.extname(file.path).toLowerCase()),
  );
  const originalTotal = currentFiles.reduce((sum, file) => sum + file.originalSize, 0);
  const selectedTotal = currentFiles.reduce(
    (sum, file) => sum + (file.optimizedSize ?? file.originalSize),
    0,
  );
  const generatedTotal = currentFiles.reduce(
    (sum, file) => sum + (file.optimizedSize ?? 0) + (file.posterSize ?? 0),
    0,
  );
  const savings = originalTotal - selectedTotal;
  const savingsPercent = originalTotal ? ((savings / originalTotal) * 100).toFixed(1) : "0.0";
  const statusCounts = new Map();
  const changeCounts = new Map();
  for (const file of currentFiles) {
    statusCounts.set(
      file.optimizationStatus,
      (statusCounts.get(file.optimizationStatus) ?? 0) + 1,
    );
    changeCounts.set(
      file.changeType,
      (changeCounts.get(file.changeType) ?? 0) + 1,
    );
  }

  console.log(
    `Discovered ${images.length} images and ${videos.length} videos (${formatBytes(originalTotal)} originals).`,
  );
  console.log(
    `Optimized: ${images.filter((file) => file.optimizationStatus === "optimized").length} images, ${videos.filter((file) => file.optimizationStatus === "optimized").length} videos.`,
  );
  console.log(`Original total: ${formatBytes(originalTotal)}.`);
  console.log(
    `Optimized total in use: ${formatBytes(selectedTotal)}; potential savings: ${formatBytes(savings)} (${savingsPercent}%).`,
  );
  console.log(
    `Generated derivatives and posters: ${formatBytes(generatedTotal)}. Originals are retained, so this is not a reduction in repository/deployment disk usage.`,
  );
  if (includeGenerated) {
    const generatedPaths = await walkGeneratedMedia(generatedRoot);
    const generatedImages = generatedPaths.filter(
      (filePath) =>
        !videoExtensions.has(path.extname(filePath).toLowerCase()),
    );
    const generatedVideos = generatedPaths.filter((filePath) =>
      videoExtensions.has(path.extname(filePath).toLowerCase()),
    );
    const generatedBytes = await generatedPaths.reduce(
      async (totalPromise, filePath) =>
        (await totalPromise) + (await fs.stat(filePath)).size,
      Promise.resolve(0),
    );
    console.log(
      `Generated files currently on disk: ${generatedImages.length} images/posters, ${generatedVideos.length} videos (${formatBytes(generatedBytes)}).`,
    );
    console.log(
      `Total discovered including generated files: ${images.length + generatedImages.length} images, ${videos.length + generatedVideos.length} videos.`,
    );
    const referencedGeneratedPaths = new Set(
      currentFiles.flatMap((file) =>
        [file.outputPath, file.posterPath].filter(Boolean),
      ),
    );
    const orphanedGeneratedPaths = generatedPaths.filter(
      (filePath) =>
        !referencedGeneratedPaths.has(toProjectPath(filePath)),
    );
    console.log(
      `Generated files not referenced by the manifest: ${orphanedGeneratedPaths.length}.`,
    );
    for (const filePath of orphanedGeneratedPaths) {
      console.log(`- ${toProjectPath(filePath)}`);
    }
    const outputHashes = new Map();
    for (const filePath of generatedPaths) {
      const sha256 = await hashFile(filePath);
      const matches = outputHashes.get(sha256) ?? [];
      matches.push(toProjectPath(filePath));
      outputHashes.set(sha256, matches);
    }
    const outputDuplicates = [...outputHashes.values()].filter(
      (matches) => matches.length > 1,
    );
    console.log(`Exact duplicate generated groups: ${outputDuplicates.length}.`);
    for (const matches of outputDuplicates) {
      console.log(`- ${matches.join(" | ")}`);
    }
  }
  console.log(
    `Processed ${changedCount}; unchanged ${reusedCount}; source references updated ${referenceUpdates}.`,
  );
  console.log(
    `File changes: ${[...changeCounts].map(([change, count]) => `${change}=${count}`).join(", ") || "none"}.`,
  );
  console.log(
    `Statuses: ${[...statusCounts].map(([status, count]) => `${status}=${count}`).join(", ") || "none"}`,
  );
  const duplicateGroups = new Map();
  for (const file of currentFiles) {
    if (!file.sha256) continue;
    const matches = duplicateGroups.get(file.sha256) ?? [];
    matches.push(file.path);
    duplicateGroups.set(file.sha256, matches);
  }
  const duplicates = [...duplicateGroups.values()].filter(
    (matches) => matches.length > 1,
  );
  console.log(`Exact duplicate groups: ${duplicates.length}.`);
  for (const matches of duplicates) {
    console.log(`- ${matches.join(" | ")}`);
  }

  const largeFiles = currentFiles.filter(
    (file) =>
      file.originalSize > 50 * 1024 * 1024 ||
      (file.optimizedSize ?? 0) > 50 * 1024 * 1024,
  );
  if (largeFiles.length === 0) {
    console.log("Files above 50 MB or 100 MB: none.");
  } else {
    console.log("Files above 50 MB or 100 MB:");
    for (const file of largeFiles) {
      const markers = [
        file.originalSize > 50 * 1024 * 1024 ? "source >50 MB" : "",
        file.originalSize > 100 * 1024 * 1024 ? "source >100 MB" : "",
        (file.optimizedSize ?? 0) > 50 * 1024 * 1024 ? "output >50 MB" : "",
        (file.optimizedSize ?? 0) > 100 * 1024 * 1024 ? "output >100 MB" : "",
      ].filter(Boolean);
      console.log(`- ${file.path}: ${formatBytes(file.originalSize)} (${markers.join(", ")})`);
    }
  }

  const unoptimised = currentFiles.filter(
    (file) => file.optimizationStatus !== "optimized",
  );
  if (unoptimised.length > 0) {
    console.log("Files not optimised:");
    for (const file of unoptimised) {
      console.log(`- ${file.path}: ${file.optimizationStatus} — ${file.optimizationReason ?? "no reason provided"}`);
    }
  }
}

async function main() {
  const previousManifest = await readPreviousManifest();
  if (reportOnly) {
    const currentFiles = previousManifest.files.filter(
      (file) => !["missing", "renamed"].includes(file.optimizationStatus),
    );
    await printSummary(currentFiles, 0, currentFiles.length, 0, true);
    return;
  }

  const previousByPath = new Map(previousManifest.files.map((file) => [file.path, file]));
  const mediaPaths = (await walk(root, (filePath) =>
    supportedExtensions.has(path.extname(filePath).toLowerCase()),
  )).sort();
  const currentPaths = new Set(mediaPaths.map(toProjectPath));
  const selectedMediaPaths = mediaPaths.filter(isSelectedMedia);
  const selectedVideos = selectedMediaPaths.filter((filePath) =>
    videoExtensions.has(path.extname(filePath).toLowerCase()),
  );
  let videoToolsAvailable = true;
  if (selectedVideos.length > 0) {
    const [ffprobeAvailable, ffmpegAvailable] = await Promise.all([
      isCommandAvailable("ffprobe"),
      isCommandAvailable("ffmpeg"),
    ]);
    videoToolsAvailable = ffprobeAvailable && ffmpegAvailable;
    if (!videoToolsAvailable) {
      const missingTools = [
        !ffprobeAvailable && "ffprobe",
        !ffmpegAvailable && "ffmpeg",
      ].filter(Boolean);
      console.warn(
        `Warning: Video optimization was skipped because FFmpeg tools are unavailable (missing: ${missingTools.join(", ")}). Original videos will be preserved.`,
      );
    }
  }
  const previousMissing = previousManifest.files.filter(
    (file) =>
      supportedExtensions.has(path.extname(file.path).toLowerCase()) &&
      isSelectedMedia(file.path) &&
      !currentPaths.has(file.path),
  );
  const previousByHash = new Map();
  for (const previous of previousMissing.filter(
    (file) => !["missing", "renamed"].includes(file.optimizationStatus),
  )) {
    const matches = previousByHash.get(previous.sha256) ?? [];
    matches.push(previous);
    previousByHash.set(previous.sha256, matches);
  }

  const renamedPaths = new Map();
  for (const filePath of selectedMediaPaths) {
    const relativePath = toProjectPath(filePath);
    if (previousByPath.has(relativePath)) continue;
    const hash = await hashFile(filePath);
    const matches = previousByHash.get(hash) ?? [];
    if (matches.length === 1) {
      renamedPaths.set(matches[0].path, relativePath);
    }
  }

  const currentFiles = [];
  let changedCount = 0;
  let reusedCount = 0;
  for (const filePath of selectedMediaPaths) {
    const relativePath = toProjectPath(filePath);
    const previous = previousByPath.get(relativePath);
    const renamedFrom = [...renamedPaths].find(([, newPath]) => newPath === relativePath)?.[0];
    const renameSource = renamedFrom ? previousByPath.get(renamedFrom) : null;
    const file = await processMedia(
      filePath,
      previous,
      renameSource,
      videoToolsAvailable,
    );
    if (file.reused) reusedCount += 1;
    else changedCount += 1;
    delete file.reused;
    currentFiles.push(file);
  }

  const missingFiles = previousMissing.map((file) => {
    const renamedTo = renamedPaths.get(file.path);
    const status = renamedTo
      ? "renamed"
      : file.optimizationStatus === "renamed"
        ? "renamed"
        : "missing";
    return {
      ...file,
      changeType: status,
      optimizationStatus: status,
      renamedTo: renamedTo ?? file.renamedTo ?? null,
    };
  });
  const retainedFiles = previousManifest.files.filter(
    (file) =>
      supportedExtensions.has(path.extname(file.path).toLowerCase()) &&
      !isSelectedMedia(file.path),
  );
  const allCurrentFiles = [...currentFiles, ...retainedFiles];
  const referenceUpdates = await updateReferences(
    currentFiles,
    previousByPath,
    renamedPaths,
  );
  const manifestFiles = [...allCurrentFiles, ...missingFiles].sort((a, b) =>
    a.path.localeCompare(b.path),
  );
  const manifestUnchanged =
    JSON.stringify(previousManifest.files) === JSON.stringify(manifestFiles);
  const manifest = {
    version: 1,
    updatedAt: manifestUnchanged
      ? previousManifest.updatedAt ?? new Date().toISOString()
      : new Date().toISOString(),
    files: manifestFiles,
  };
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  await printSummary(currentFiles, changedCount, reusedCount, referenceUpdates);
  if (currentFiles.some((file) =>
    ["failed", "unreadable"].includes(file.optimizationStatus)
  )) {
    process.exitCode = 1;
  }
}

await main();
