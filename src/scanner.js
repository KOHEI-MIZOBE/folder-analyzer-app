const fs = require("fs/promises");
const path = require("path");
const {
  EXCLUDED_DIRECTORIES,
  EXCLUDED_EXTENSIONS,
} = require("./config");

function normalizeExtension(fileName) {
  return path.extname(fileName || "").toLowerCase();
}

function shouldSkip(entryName, isDirectory) {
  if (entryName === ".env") {
    return true;
  }

  if (isDirectory && EXCLUDED_DIRECTORIES.has(entryName)) {
    return true;
  }

  if (!isDirectory && EXCLUDED_EXTENSIONS.has(normalizeExtension(entryName))) {
    return true;
  }

  return false;
}

async function scanFolder(targetRootPath) {
  const absoluteRoot = path.resolve(targetRootPath);
  const rootStat = await fs.stat(absoluteRoot);

  if (!rootStat.isDirectory()) {
    throw new Error(`対象パスがフォルダではありません: ${absoluteRoot}`);
  }

  const records = [];

  async function walk(currentPath, level) {
    const directoryEntries = await fs.readdir(currentPath, { withFileTypes: true });
    directoryEntries.sort((a, b) => a.name.localeCompare(b.name, "ja"));

    for (const entry of directoryEntries) {
      const isDirectory = entry.isDirectory();
      if (shouldSkip(entry.name, isDirectory)) {
        continue;
      }

      const fullPath = path.join(currentPath, entry.name);
      const entryStat = await fs.stat(fullPath);
      const extension = isDirectory ? "" : normalizeExtension(entry.name);

      records.push({
        level,
        type: isDirectory ? "folder" : "file",
        name: entry.name,
        extension,
        fullPath,
        sizeBytes: isDirectory ? "" : entryStat.size,
        updatedAt: entryStat.mtime,
      });

      if (isDirectory) {
        await walk(fullPath, level + 1);
      }
    }
  }

  await walk(absoluteRoot, 1);
  return records;
}

module.exports = {
  scanFolder,
};
