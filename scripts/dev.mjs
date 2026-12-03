import { spawn } from "node:child_process";
import path from "node:path";
import chokidar from "chokidar";
import { isMediaPath } from "./media-formats.mjs";

const root = process.cwd();
const ignoredDirectories = new Set([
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
const mediaScript = path.join(root, "scripts", "optimise-media.mjs");
const nextCli = path.join(root, "node_modules", "next", "dist", "bin", "next");
let watcher;
let nextProcess;
let debounceTimer;
let optimizationProcess;
let optimizationQueued = false;
let stopping = false;

function isIgnored(filePath) {
  const relativePath = path.relative(root, filePath);
  return relativePath.split(path.sep).some((segment) => {
    const name = segment.toLowerCase();
    return ignoredDirectories.has(name) || /backup/i.test(name);
  });
}

function runNodeScript(scriptPath, args = []) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [scriptPath, ...args], {
      cwd: root,
      stdio: "inherit",
    });
    child.once("error", (error) => {
      console.error(`Unable to start ${path.basename(scriptPath)}:`, error);
      resolve(1);
    });
    child.once("close", (code) => resolve(code ?? 1));
  });
}

function scheduleOptimization() {
  if (stopping) return;
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    if (optimizationProcess) {
      optimizationQueued = true;
      return;
    }

    optimizationProcess = runNodeScript(mediaScript, ["--check"]);
    void optimizationProcess.then((code) => {
      optimizationProcess = null;
      if (code !== 0) {
        console.error(
          `Media optimization after a file change failed with exit code ${code}.`,
        );
      }
      if (optimizationQueued && !stopping) {
        optimizationQueued = false;
        scheduleOptimization();
      }
    });
  }, 700);
}

async function closeWatcher() {
  clearTimeout(debounceTimer);
  if (watcher) await watcher.close();
}

async function stop(signal) {
  if (stopping) return;
  stopping = true;
  await closeWatcher();
  if (nextProcess && nextProcess.exitCode === null) {
    nextProcess.kill(signal);
  }
}

async function main() {
  watcher = chokidar.watch(root, {
    awaitWriteFinish: {
      pollInterval: 100,
      stabilityThreshold: 700,
    },
    ignored: isIgnored,
    ignoreInitial: true,
  });
  await new Promise((resolve, reject) => {
    watcher.once("ready", resolve);
    watcher.once("error", reject);
  });
  watcher.on("error", (error) => {
    console.error("Media watcher error:", error);
  });
  watcher.on("all", (event, filePath) => {
    if (
      (event === "add" || event === "change") &&
      isMediaPath(filePath) &&
      !isIgnored(filePath)
    ) {
      scheduleOptimization();
    }
  });

  const initialCheck = await runNodeScript(mediaScript, ["--check"]);
  if (initialCheck !== 0) {
    await closeWatcher();
    process.exitCode = initialCheck;
    return;
  }

  nextProcess = spawn(
    process.execPath,
    [nextCli, "dev", ...process.argv.slice(2)],
    {
      cwd: root,
      stdio: "inherit",
    },
  );
  nextProcess.once("error", (error) => {
    console.error("Unable to start the Next.js development server:", error);
    process.exitCode = 1;
    void closeWatcher();
  });
  nextProcess.once("close", (code, signal) => {
    stopping = true;
    void closeWatcher().finally(() => {
      process.exitCode = code ?? (signal ? 1 : 0);
    });
  });

  process.once("SIGINT", () => void stop("SIGINT"));
  process.once("SIGTERM", () => void stop("SIGTERM"));
}

main().catch(async (error) => {
  console.error("Unable to start media-aware development mode:", error);
  await closeWatcher();
  process.exitCode = 1;
});
