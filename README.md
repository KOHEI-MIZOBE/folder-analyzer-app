# folder-analyzer-app

フォルダ配下を再帰解析し、ファイル情報と説明をExcelに出力するCLIアプリです。

## 機能

- 指定フォルダ配下を再帰走査
- 除外対象（`.git`, `node_modules`, `dist`, `build`, `.env`, `.exe`, `.dll`, `.zip`）をスキップ
- ファイル情報（階層、種別、名前、拡張子、パス、サイズ、更新日時）を収集
- `.txt`, `.md`, `.js` の説明生成
  - `OPENAI_API_KEY` があれば OpenAI API で要約
  - 未設定時はローカル要約にフォールバック
- `output/folder_report.xlsx` へ出力

## セットアップ

```bash
npm install
```

## 実行

引数あり:

```bash
npm start -- "C:\\Users\\yourname\\Documents\\ProjectA"
```

引数なし:

```bash
npm start
```

対話入力でフォルダパスを受け取ります。

## 環境変数

`.env.example` を `.env` にコピーして必要に応じて設定します。

```env
OPENAI_API_KEY=your_api_key
```

## 出力カラム

- No
- 階層
- 種別
- ファイル名
- 拡張子
- パス
- リンク
- サイズ
- 更新日時
- 説明
