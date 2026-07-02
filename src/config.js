const path = require("path");

const EXCLUDED_DIRECTORIES = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
]);

const EXCLUDED_EXTENSIONS = new Set([
  ".exe",
  ".dll",
  ".zip",
]);

const AI_TARGET_EXTENSIONS = new Set([
  ".txt",
  ".md",
  ".js",
]);

const MAX_READ_BYTES = 8 * 1024;
const DEFAULT_OUTPUT_PATH = path.join(process.cwd(), "output", "folder_report.xlsx");

module.exports = {
  EXCLUDED_DIRECTORIES,
  EXCLUDED_EXTENSIONS,
  AI_TARGET_EXTENSIONS,
  MAX_READ_BYTES,
  DEFAULT_OUTPUT_PATH,
};
