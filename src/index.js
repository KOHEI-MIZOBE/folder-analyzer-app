require("dotenv").config();

const path = require("path");
const readline = require("readline");
const { scanFolder } = require("./scanner");
const { addDescriptions } = require("./analyzer");
const { writeExcel } = require("./excelWriter");
const { DEFAULT_OUTPUT_PATH } = require("./config");

function askInput(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  const argumentPath = process.argv[2];
  const targetPath = argumentPath || (await askInput("フォルダパスを入力してください: "));

  if (!targetPath) {
    throw new Error("フォルダパスが指定されていません。");
  }

  const resolvedTarget = path.resolve(targetPath);
  console.log(`解析を開始します: ${resolvedTarget}`);

  const scanned = await scanFolder(resolvedTarget);
  const analyzed = await addDescriptions(scanned);

  const outputPath = path.resolve(DEFAULT_OUTPUT_PATH);
  const written = await writeExcel(analyzed, outputPath);

  console.log("Excelを出力しました。");
  console.log(written);
  console.log(`総レコード数: ${analyzed.length}`);
}

main().catch((error) => {
  console.error("エラーが発生しました:", error.message);
  process.exit(1);
});
