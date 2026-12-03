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
  ".svg",
  ".ico",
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
  ".m2ts",
  ".wmv",
  ".flv",
  ".ogv",
  ".mxf",
]);

export const supportedExtensions = new Set([
  ...imageExtensions,
  ...videoExtensions,
]);

export function isMediaPath(filePath) {
  return supportedExtensions.has(path.extname(filePath).toLowerCase());
}
