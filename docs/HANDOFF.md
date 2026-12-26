# 專案交接（print-sheet）

## 目標與使用情境
- 提供手機、平板與電腦通用的「影印台紙（Print Sheet）」，解決辦手續印證件正反面、報帳拼收據、超商 6 元印 4×6 大頭照的痛點。
- 採實體 A4／4×6 紙面隱喻、無印極簡風、低心智負擔與完全本機零上傳隱私保護。

## 使用者已確認的偏好、專案例外及原因
- 公開清單一行介紹（草稿 A）：`本機零上傳！證件與收據 1:1 排進 A4／4×6，一鍵加浮水印出超商可印 PDF`
- 完整正式版發布（無 `Beta` 標記）；18 語系、單檔離線版、Service Worker、GoatCounter。
- 正式目的地：`peterkuo/print-sheet`（Public、`main` 根目錄、`https://peterkuo.github.io/print-sheet/`）。
- 隱私底線：照片只留記憶體、不寫 `localStorage`，僅儲存版型／浮水印／黑白偏好（`print-sheet:prefs:v1`，含 `schemaVersion: 1`）與手動語系（`print-sheet:lang:v1`）。
- R053 分享配置：歸類「純個人即時工具」，置於「？」說明頁頂端顯眼處（`#help-share-btn`），點擊優先 `navigator.share`，否則複製 `https://peterkuo.github.io/print-sheet/` 並顯示 1.8s 不擠動版面 Toast；全失敗時顯示可選取網址欄。

## 檔案分工、資料保存、版本與快取機制
- `index.html`：英文預設頁、Open Graph（`og:type`/`og:title`/`og:description`/`og:url`/`og:image`）、19 個 `canonical`/`hreflang`、全域錯誤逃生列（`#error-banner`）、紙面槽位、控制面板、列印區、`?` 說明（頂端 R053 分享、語系切換、更新、下載、歷史版本 `<details id="versions">` 與 R042 連結）。
- `style.css`：共用 Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min: 44px`）、WCAG AA 對比、`:focus-visible`、觸控目標 ≥ 44×44px（槽位角落小鈕採 `28px + ::after` 擴大熱區保留證件預覽可視面積）、`prefers-reduced-motion`、安全置中橫向卷軸、`@media print`。
- `app.js`、`pdf-writer.js`：4 組物理公釐版型、300 DPI Canvas 與零相依 PDF 1.4 產生器、安全 `localStorage` 包裝與 `schemaVersion: 1` 驗證／損毀自癒、全域 `error`/`unhandledrejection` 逃生出口、清空 4.5s 記憶體 Undo、1.8s 非擠動 Toast、快捷鍵（`?` 開說明、`Esc` 關彈窗）、R053 分享降級鏈。
- `locales.js`：完整 18 語系（含 R053 分享、Undo、錯誤提示、歷史版本、快捷鍵說明）。
- `site.js`、`sw.js`、`download.js`、`offline.html`：瀏覽器與安裝版隔離快取、線上動態讀取 `./history/index.json`、單檔離線下載（`Ctrl/⌘+S`）、GoatCounter 線上計數（`/print-sheet/`）。
- `version.js`（`v003`）、`history/index.json`（含 `v001`）、`history/v001.html`、`tools/blocked-versions.json`、`tools/history.mjs`、`tools/build-offline.mjs`、`tools/verify.mjs`、`tools/smoke.mjs`、`.github/workflows/verify.yml`。

## 本機預覽、測試、建置及發布指令
- 封存已發布舊版：`node tools/history.mjs <full-40-char-commit>`
- 重建離線單檔：`node tools/build-offline.mjs`
- 靜態與單元驗證：`node --test tools/verify.mjs`
- 瀏覽器煙霧測試（CI / 已裝 playwright 環境）：`node tools/smoke.mjs`
- 本機預覽：`python -m http.server 8761`

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/print-sheet`（Public）
- 分支與 Pages 來源：`main` / `/`
- 正式網址：`https://peterkuo.github.io/print-sheet/`

## 已測項目與結果、實機待測項目
- 自動化驗收（2026-12-26，v003，依 `docs/REVIEW.md` 全量修繕）：
  - **Top 1**：槽位內支援單指／滑鼠拖曳平移（`offsetX`/`offsetY` 歸一化比例，螢幕預覽與 300 DPI 匯出 1:1 同步）與雙指捏合／滾輪／滑桿縮放（`zoom` 0.5×～3×，僅存記憶體不落盤）；統一 `id-passbook` 前兩格 ID 為 `front`/`back`，切換「證件正反」與「證件+存摺」照片無痛延續。
  - **Top 2**：修正 `@media print` 物理公釐鎖定（動態 `@page { size: Wmm Hmm; margin: 0; }` 與 `--print-w`/`--print-h`），徹底解決 4×6 直接列印被放大成 A4 問題；切換至 `photo-4x6` 時自動暫停浮水印並於切回證件版型自動恢復；將 `#btn-clear` 獨立移至 `.clear-row` 遠離高頻輸出鍵；單張移除亦支援 4.5s Undo（R099）。
  - **Top 3**：移除白紙內重複的 `#paper-footer-mark`，將 `#paper-meta` 移至白紙外部正上方還原純淨「所見即所印」；改採紙張外部情境式微調工具條 `#slot-editor-bar`（零遮擋預覽、全按鈕 ≥ 44×44px、以明確短字「滿版／完整」取代 `⤢`/`⤡`），`.chip-btn` 補齊 44px 熱區，Toast 升級 R098 `popover="manual"` Top Layer，PDF 匯出成功後附帶輕量「分享」出口，同步補齊 18 語系與重建 `offline.html`。
  - 測試結果：`node --test tools/verify.mjs`（10/10 PASS）、`stability-lint.mjs print-sheet`（0 error, 0 warn）、`stability-smoke.mjs print-sheet`（5/5 gates PASS）。
- 自動化驗收（2026-12-25，v002）：
  - `tools/verify.mjs`（9 項：JS 語法、版號與 R042/R053/OG/零 CDN、離線單檔一致、18 語系鍵值齊備、目錄名 18 語系、歷史索引與實體檔、CSS tokens + reduced-motion、PDF 1.4 `/MediaBox` 單元測試）：PASS（9/9）。
  - 無頭 Edge CDP 煙霧測試（桌面 `1280x800` `zh-TW`、手機 `390x844` `zh-TW`、`ar` RTL、單檔 `offline.html` `file://`、歷史封存 `history/v001.html`）：PASS（0 `console.error`/0 `pageerror`/0 HTTP≥400、0 水平溢位、觸控目標 ≥ 44px、拖放上傳＋清空 Undo＋`schemaVersion: 1` 重整還原＋損毀 JSON 自癒＋全域錯誤列＋R053 分享複製＋1.8s Toast 零版面偏移＋`?`/`Esc` 焦點歸還）。
  - `history/v001.html` 封存來源：`defbfc0ced92d0447929a100e4ec6f386252e299`（2026-12-25）。
- 待實機驗收：iPhone Safari / Android Chrome 拍照匯入、系統原生 `navigator.share` 面板與取消行為、超商 ibon 1:1 實際列印尺寸、主畫面安裝與手動更新流程。
- 注意：`webApps` 公開清單由協調者統一批次同步，本輪未異動 `webApps`。
