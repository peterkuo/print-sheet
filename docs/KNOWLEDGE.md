# print-sheet 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔為 `print-sheet` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後維持 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 提供手機、平板與電腦通用的純靜態、零上傳「影印台紙（Print Sheet）」，解決辦手續印證件正反面、報帳拼收據、超商 6 元印 4×6 大頭照的痛點，採實體 A4／4×6 紙面隱喻與無印極簡風。

### 🏛️ 不可動憲法原則
- **零上傳隱私底線**：使用者放入的證件、存摺與收據照片僅存於瀏覽器記憶體，絕不寫入 `localStorage`、不放進分享連結、不上傳任何伺服器；重整或關閉頁面即清空。
- **物理 1:1 尺寸精準**：輸出 PDF 採純 JS PDF 1.4 產生器，依公釐轉 pt 寫入 `/MediaBox`（A4 為 `595.28 × 841.89 pt`），不依賴外部 CDN 或第三方函式庫。
- **R053 分享配置歸類**：純個人即時工具，分享按鈕置於「？」說明頁頂端顯眼處，守住主頁 80/20 極簡，只分享乾淨正式網址（`https://peterkuo.github.io/print-sheet/`）。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-25`：公開清單一行介紹定案（草稿 A）：「本機零上傳！證件與收據 1:1 排進 A4／4×6，一鍵加浮水印出超商可印 PDF」
- `2026-12-25`：以完整正式版發布（非 Beta），採 18 語系、單檔離線版、Service Worker 與 GoatCounter。
- `2026-12-25`：「依 Web App 開發與 UI 專業自行判斷、全面升級最新規範（含 `webapp-kit` `d6540e5`）、打磨 UI/互動、自動封存舊版、CI 與發布。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 專門用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項。

- `2026-12-25`｜**PDF 1.4 嵌入 JPEG 的取捨**｜以 Canvas 繪製 300 DPI JPEG 再直接包進 `/DCTDecode` 串流，免裝任何龐大 PDF 函式庫；代價是若使用者直接開瀏覽器列印需設「實際大小／100%」避免被系統縮放，超商機台則依 PDF `/MediaBox` 自動對齊 1:1。｜未來可選：若有人需要單檔多頁 PDF，再擴充 `pdf-writer.js` 支援多頁 Kids 陣列。
- `2026-12-25`｜**照片不持久化 vs 復原（Undo）**｜為嚴守隱私底線，照片絕不進 `localStorage`；「清空」提供的 Undo 僅保留記憶體快照 4.5 秒，時間到或上傳新照片即清除參考，兼顧防誤觸與零殘留。
- `2026-12-25`｜**版型槽位工具按鈕（`.slot-action-btn`）尺寸取捨**｜手機 390px 下證件槽位僅約 105×66px，若三個角落按鈕皆設 44×44px 會整張蓋住證件預覽；故維持視覺 28px 並以 `::after { inset: -4px }` 與 `gap: 8px` 擴大熱區，主控按鈕則全數 ≥ 44×44px。
- `2026-12-25`｜**`offline.html` 與歷史版本隔離**｜`tools/build-offline.mjs` 會移除 `site.js`、`download.js` 與 `<!-- web:install -->` 區塊，確保離線單檔 0 外部請求；`history/vNNN.html` 另加 CSP 與 `archive:print-sheet:vNNN:` 儲存前綴隔離，且允許 R042 `webApps` 靜態連結。
- `2026-12-25`｜**偏好資料 `schemaVersion` 與逃生出口**｜沿用 `print-sheet:prefs:v1` 鍵名確保舊版無縫升級，寫入時補 `schemaVersion: 1`，讀取相容無欄位舊資料；損毀 JSON 會自動清除該筆壞偏好降級回預設值。全域 `error`/`unhandledrejection` 僅顯示低調提示條，提供「重設設定並重新載入」與「重新載入」。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜四層規範升級（v002）｜導入共用 CSS Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min`）、`prefers-reduced-motion`、Open Graph（含動態語系同步）、R053 `help-top` 分享鍵（18 語系）、快捷鍵 `?`/`Esc`/`Ctrl+⌘+S`、清空 Undo 與 GitHub Actions CI（`tools/verify.mjs` + `tools/smoke.mjs`）。
- `2026-12-25`｜Service Worker 與歷史清單分離｜`sw.js` 刻意不快取 `./history/*`，由 `site.js` 僅在線上動態讀取 `./history/index.json` 展開「歷史版本」，避免離線快取膨脹且離線不噴錯誤。

### 踩坑與解法（防重踩）
- `2026-12-25`｜**Flexbox `overflow-x: auto` + `justify-content: center` 左側裁切**｜手機版 `.template-bar` 若直接用 `justify-content: center`，內容超寬時左邊按鈕會滑不過去。改用 `justify-content: flex-start` 搭配 `@supports (justify-content: safe center)` 解決。
- `2026-12-25`｜**淡灰字體 WCAG AA 對比度不足**｜舊版 `--ink-faint: #9b958a` 在白紙上僅 2.97:1（未達 4.5:1）。調整 `--ink-muted: #5c574e`（6.30–7.17:1）與 `--ink-faint: #6c665c`（4.99–5.69:1），維持溫潤階層並全數達標。
- `2026-12-25`｜**彈窗開啟瞬間 `scale(0.985)` 造成文字微糊且觸控測量小於 44px**｜將 `modal-in` 動畫改為純 `opacity` + `translateY(6px)`，維持框線銳利與 44px 觸控尺寸穩定。
- `2026-12-25`｜**歷史封存 `history.mjs` 舊版相容**｜範本預設會阻擋任何 `href=`/`src=`，且 `enableDownload()` 假設 `<dialog>`。本專案改寫 `tools/history.mjs`：白名單放行 `https://peterkuo.github.io/webApps/`、針對 HTML 屬性掃描而非誤傷 JS `img.src=`，並改掛 `#help-modal .modal-footer`。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無未壓縮項目；下次討論拍板或解坑時追加於此）
