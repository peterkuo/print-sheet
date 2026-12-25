# print-sheet 專案規範

- 沿用 `C:\projects\webApp\webapp-kit` 共通規範（包含先討論、分兩次確認實作與 git & gh、無印極簡風、R042 署名與清單連結）。
- 專案定位：純靜態、零上傳、本機 300 DPI 處理的「影印台紙」（證件／收據 A4 實尺寸排版＋4×6 大頭照 8 張拼版）。
- 隱私原則：**使用者放入的證件與收據照片僅存於記憶體，絕不寫入 `localStorage` 或上傳外部伺服器**；僅保存版型、浮水印與黑白影印偏好。
- 開發階段：目前為階段 A（繁體中文主語言，UI 與互動確認期）；定案後進入階段 B 補齊多語系、離線單檔與公開清單文案。

## 本機預覽指令

```powershell
cd C:\projects\webApp\print-sheet
python -m http.server 8761
```
