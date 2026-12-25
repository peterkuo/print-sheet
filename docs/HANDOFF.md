# 專案交接（print-sheet）

## 目標與使用情境
- 提供手機、平板與電腦通用的「影印台紙（Print Sheet）」，解決辦手續印證件正反面、報帳拼收據、超商 6 元印 4×6 大頭照的痛點。
- 採實體 A4／4×6 紙面隱喻、無印極簡風、低心智負擔與完全本機零上傳隱私保護。

## 使用者已確認的偏好、專案例外及原因
- 2026-12-25 使用者確認：
  - 公開清單一行介紹（草稿 A）：`本機零上傳！證件與收據 1:1 排進 A4／4×6，一鍵加浮水印出超商可印 PDF`
  - 以**完整正式版 v001** 發布（18 語系、單檔離線版、Service Worker、GoatCounter、英文 README）。
  - 首次上線目的地：`peterkuo/print-sheet`（Public、`main` 根目錄、`https://peterkuo.github.io/print-sheet/`）。
- 隱私設計：照片只留記憶體、不寫 `localStorage`，僅儲存版型／浮水印／黑白偏好（`print-sheet:prefs:v1`）與手動語系（`print-sheet:lang:v1`）。

## 檔案分工、資料保存、版本與快取機制
- `index.html`：英文預設頁、19 個 `canonical`/`hreflang`、紙面槽位、控制面板、列印區、`?` 說明（含語系切換、更新、下載與 R042 連結）。
- `style.css`：無印暖紙配色、安全區留白、手機直向與平板／電腦雙欄響應式配置、`@media print`。
- `app.js`、`pdf-writer.js`：4 組物理公釐版型、Canvas 即時預覽與 300 DPI 輸出、零相依 PDF 1.4 產生器。
- `locales.js`：完整 18 語系與語言優先順序（`?lang=` → 手動 → 瀏覽器首選 → `en`）。
- `site.js`、`sw.js`、`download.js`、`offline.html`：瀏覽器與安裝版隔離快取（含 R037 `from=webApps`）、單檔離線下載（`Ctrl+S`/`⌘S`）、GoatCounter 線上計數（`/print-sheet/`）。
- `version.js`（`v001`）、`history/index.json`（`[]`）、`sitemap.xml`、`tools/directory-names.json`、`tools/build-offline.mjs`。

## 本機預覽、測試、建置及發布指令
- 重建離線單檔：`node tools/build-offline.mjs`
- 本機預覽：`python -m http.server 8761`

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/print-sheet`（Public）
- 分支與 Pages 來源：`main` / `/`
- 正式網址：`https://peterkuo.github.io/print-sheet/`

## 已測項目與結果、實機待測項目
- 自動化驗收（2026-12-25）：
  - `directory-names.json` 18 語系驗證：PASS
  - 7 支 JS 語法檢查（`node --check`）：PASS
  - HTML 靜態檢查（0 重複 ID、0 非預期絕對路徑／CDN）：PASS
  - 無頭瀏覽器煙霧測試（桌面 `zh-TW`、手機 `zh-TW`、手機 `ar` RTL、單檔 `offline.html` `file://`）：PASS（0 錯誤、0 失敗請求、無水平溢位、PDF 魔術位元組、重整偏好還原＋照片清空、語系切換）。
- 待實機驗收：iPhone Safari / Android Chrome 拍照匯入、超商 ibon 1:1 實際列印尺寸、主畫面安裝與手動更新流程。
