# Print Sheet

Live app: **https://peterkuo.github.io/print-sheet/**

More tools: [App Directory](https://peterkuo.github.io/webApps/)

A zero-upload, offline-ready A4 and 4×6 true-scale layout sheet for ID cards, bankbooks, receipts, and 2-inch passport photos. Built as a lightweight static Web App with a built-in pure JavaScript PDF 1.4 writer—everything runs strictly in your browser.

## Features
- **True 1:1 millimeter alignment**:
  - **ID Front & Back (A4)**: Two standard ISO/IEC 7810 ID-1 slots (`85.6 × 54 mm`).
  - **ID + Passbook (A4)**: Two ID slots plus a large bankbook/passport area (`160 × 105 mm`).
  - **4 Receipts (A4)**: 2×2 grid (`90 × 126 mm` each) for expense reimbursement and insurance claims.
  - **4×6 ID Photos**: Upload 1 portrait to tile 8 standard 2-inch photos (`35 × 45 mm`) at 300 DPI.
- **One-tap protection & photocopy clarity**: Diagonal custom watermark with quick presets, plus high-contrast **B&W Photocopy** mode.
- **Print-ready export**: 300 DPI true-size PDF (ideal for convenience store kiosks such as 7-11 ibon / FamiPort), 300 DPI JPG, or direct browser print.
- **18 languages**: English, 繁體中文, 简体中文, 日本語, 한국어, Español, Português, Français, Deutsch, Italiano, Русский, Türkçe, العربية, हिन्दी, বাংলা, Bahasa Indonesia, Tiếng Việt, ไทย.

## Platforms & Add to Home Screen
Works on iPhone, iPad, Android phones/tablets, and desktop browsers (drag-and-drop supported on desktop).
- **iPhone / iPad (Safari)**: Tap Share → **Add to Home Screen** (enable "Open as Web App" if shown).
- **Android (Chrome)**: Tap Menu → **Install app** (or **Add to Home screen**).

## Offline & Updates
- **Browser tabs** (and launches from the App Directory) check for updates automatically when online and fall back to cached files offline.
- **Installed Home Screen apps** stay on their installed version until you tap **Check for updates & install** in `?`.
- **Single-file offline HTML**: Press `Ctrl+S` / `⌘S` or download `offline.html` from `?` for a fixed, self-contained offline copy.

## Privacy
- **Zero uploads**: Your photos never leave your device. Photos are kept in memory only and cleared when you reload or close the page. Only non-sensitive layout/watermark preferences are saved in `localStorage`.
- **Analytics**: Online page views on `https://peterkuo.github.io/print-sheet/` are counted once per visit via GoatCounter with a fixed path (`/print-sheet/`), sending no personal data, URL parameters, or offline activity.

## Development

```bash
node tools/build-offline.mjs
node --test tools/verify.mjs
python -m http.server 8761
```

Previous releases are archived under `./history/` with `history/index.json`. Automated static, unit, and Playwright smoke checks run via GitHub Actions (`.github/workflows/verify.yml`).

## Author & License
I write under the pen name **TaiOne**, which sounds like Taiwan.

[MIT License](./LICENSE) © 2026 TaiOne
