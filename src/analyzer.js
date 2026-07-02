const fs = require("fs/promises");
const OpenAI = require("openai");
const {
  AI_TARGET_EXTENSIONS,
  MAX_READ_BYTES,
} = require("./config");

const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI({ apiKey }) : null;

function summarizeWithoutAI(extension, content) {
  if (!content || !content.trim()) {
    return "内容が空、または読み取りできませんでした。";
  }

  const trimmed = content.trim();

  if (extension === ".js") {
    const lines = trimmed.split(/\r?\n/);
    const functionMatches = trimmed.match(/function\s+\w+|=>/g);
    const importMatches = trimmed.match(/\b(import|require)\b/g);
    return `JavaScriptファイル。行数: ${lines.length}、関数らしき記述: ${functionMatches ? functionMatches.length : 0}、import/require: ${importMatches ? importMatches.length : 0}。`;
  }

  const firstLine = trimmed.split(/\r?\n/)[0].slice(0, 100);
  return `テキスト内容の要約。先頭行: ${firstLine}`;
}

async function readSnippet(filePath) {
  try {
    const buffer = await fs.readFile(filePath);
    return buffer.slice(0, MAX_READ_BYTES).toString("utf-8");
  } catch {
    return "";
  }
}

async function summarizeWithAI(content) {
  if (!openai) {
    return "OPENAI_API_KEY未設定のためローカル要約を使用";
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: "あなたはソースコードや文章ファイルの要点を日本語で1文に要約するアシスタントです。",
        },
        {
          role: "user",
          content: `次の内容を120文字以内で説明してください。\n\n${content.slice(0, 4000)}`,
        },
      ],
    });

    const text = response.choices?.[0]?.message?.content?.trim();
    return text || "AI要約の取得に失敗したためローカル要約を使用";
  } catch {
    return "AI呼び出しに失敗したためローカル要約を使用";
  }
}

async function addDescriptions(records) {
  for (const record of records) {
    if (record.type !== "file") {
      record.description = "";
      continue;
    }

    if (!AI_TARGET_EXTENSIONS.has(record.extension)) {
      record.description = "";
      continue;
    }

    const snippet = await readSnippet(record.fullPath);
    const aiSummary = await summarizeWithAI(snippet);

    if (openai && !aiSummary.includes("ローカル要約")) {
      record.description = aiSummary;
      continue;
    }

    record.description = summarizeWithoutAI(record.extension, snippet);
  }

  return records;
}

module.exports = {
  addDescriptions,
};
