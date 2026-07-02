const fs = require("fs/promises");
const path = require("path");
const ExcelJS = require("exceljs");

function toFileUri(filePath) {
  return `file:///${filePath.replace(/\\/g, "/")}`;
}

function formatDate(value) {
  if (!value) {
    return "";
  }

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return "";
  }

  return d.toISOString().replace("T", " ").slice(0, 19);
}

async function writeExcel(records, outputPath) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("report");

  sheet.columns = [
    { header: "No", key: "no", width: 7 },
    { header: "階層", key: "level", width: 8 },
    { header: "種別", key: "type", width: 10 },
    { header: "ファイル名", key: "name", width: 35 },
    { header: "拡張子", key: "extension", width: 10 },
    { header: "パス", key: "path", width: 65 },
    { header: "リンク", key: "link", width: 18 },
    { header: "サイズ", key: "size", width: 14 },
    { header: "更新日時", key: "updatedAt", width: 22 },
    { header: "説明", key: "description", width: 70 },
  ];

  sheet.getRow(1).font = { bold: true };

  records.forEach((record, index) => {
    const row = sheet.addRow({
      no: index + 1,
      level: record.level,
      type: record.type,
      name: record.name,
      extension: record.extension,
      path: record.fullPath,
      link: "open",
      size: record.sizeBytes,
      updatedAt: formatDate(record.updatedAt),
      description: record.description || "",
    });

    row.getCell("link").value = {
      text: "open",
      hyperlink: toFileUri(record.fullPath),
      tooltip: record.fullPath,
    };

    row.getCell("size").numFmt = "#,##0";
  });

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await workbook.xlsx.writeFile(outputPath);
  return outputPath;
}

module.exports = {
  writeExcel,
};
