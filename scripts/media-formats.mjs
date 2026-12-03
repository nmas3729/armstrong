import path from "node:path";

export const imageExtensions = new Set([
  ".jpg",
  ".jpeg",
  ".jpe",
  ".jfif",
  ".png",
  ".apng",
  ".webp",
  ".avif",
  ".gif",
  ".tif",
  ".tiff",
  ".bmp",
  ".heic",
  ".heif",
]);

export const videoExtensions = new Set([
  ".mp4",
  ".m4v",
  ".mov",
  ".webm",
  ".avi",
  ".mkv",
  ".mpeg",
  ".mpg",
  ".3gp",
  ".mts",
  ".m2ts",
  ".wmv",
  ".flv",
  ".ogv",
  ".ts",
  ".mxf",
]);

export const supportedExtensions = new Set([
  ...imageExtensions,
  ...videoExtensions,
  ".svg",
  ".ico",
]);

export function isMediaPath(filePath) {
  return supportedExtensions.has(path.extname(filePath).toLowerCase());
}
