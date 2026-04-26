import { access, cp, mkdir, rm } from "node:fs/promises";
import { constants } from "node:fs";
import { join } from "node:path";

const SRC_DIR = "src";
const DIST_DIR = "dist";

const requiredSourceFiles = [
  "manifest.json",
  "background.js",
  "content.js",
  "content.css",
  "sidebar.html",
  "sidebar.js",
  "sidebar.css",
  "api.js",
];

async function ensureExists(path) {
  try {
    await access(path, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

const checks = await Promise.all(
  requiredSourceFiles.map(async (file) => {
    const fullPath = join(SRC_DIR, file);
    return [fullPath, await ensureExists(fullPath)];
  })
);

const missing = checks.filter(([, ok]) => !ok).map(([file]) => file);

if (missing.length) {
  console.error("❌ Source build inputs are incomplete. Missing files:");
  for (const file of missing) {
    console.error(` - ${file}`);
  }
  process.exit(1);
}

await rm(DIST_DIR, { recursive: true, force: true });
await mkdir(DIST_DIR, { recursive: true });
await cp(SRC_DIR, DIST_DIR, { recursive: true });

console.log("✅ Build complete: src/ → dist/");
