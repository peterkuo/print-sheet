# print-sheet 專案規範

- 沿用 `C:\projects\webApp\webapp-kit` 共通規範（包含先討論、分兩次確認實作與 git & gh、無印極簡風、R042 署名與清單連結）。
- 專案定位：純靜態、零上傳、本機 300 DPI 處理的「影印台紙」（證件／收據 A4 實尺寸排版＋4×6 大頭照 8 張拼版）。
- 隱私原則：**使用者放入的證件與收據照片僅存於記憶體，絕不寫入 `localStorage` 或上傳外部伺服器**；僅保存版型、浮水印與黑白影印偏好。
- 開發階段：已發布完整正式版（18 語系、單檔離線版、Service Worker、歷史版本封存、GitHub Actions CI）。
- 分享按鈕歸類（R053）：純個人即時工具，置於「？」說明頁頂端顯眼處（`#help-share-btn`），只分享乾淨正式網址，絕不洩漏照片或私密參數。

## 本機預覽與驗證指令

```powershell
cd C:\projects\webApp\print-sheet
node tools/build-offline.mjs
node --test tools/verify.mjs
python -m http.server 8761
```
