import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { offlineHTML } from './build-offline.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8').replaceAll('\r\n', '\n');

test('JS syntax checks pass for all runtime scripts', () => {
  const scripts = ['version.js', 'locales.js', 'pdf-writer.js', 'app.js', 'site.js', 'download.js', 'sw.js'];
  for (const file of scripts) {
    execFileSync(process.execPath, ['--check', file], { cwd: new URL('..', import.meta.url) });
  }
});

test('version.js matches index.html badge and offline download attribute', () => {
  const verMatch = read('version.js').trim().match(/^const RELEASE = '(v\d{3,})';$/);
  assert.ok(verMatch, 'version.js must export const RELEASE = \'vNNN\';');
  const release = verMatch[1];
  const html = read('index.html');
  assert.ok(html.includes(`${release} <span class="author-tag">by TaiOne</span>`), 'Top bar must show R042 release + by TaiOne');
  assert.ok(html.includes(`download="print-sheet-${release}.html"`), 'Offline download filename must match RELEASE');
  assert.ok(read('offline.html').includes(`const RELEASE = '${release}';`), 'offline.html must match RELEASE');
});

test('index.html has unique IDs, Open Graph, R042, R053 share button, and zero external CDN', () => {
  const html = read('index.html');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dupes, [], `Duplicate IDs found: ${dupes.join(', ')}`);

  assert.match(html, /<meta property="og:type" content="website">/);
  assert.match(html, /<meta property="og:title" content="[^"]+">/);
  assert.match(html, /<meta property="og:description" content="[^"]+">/);

  assert.ok(html.includes('by TaiOne'), 'R042 author tag missing');
  assert.match(html, /href="https:\/\/peterkuo\.github\.io\/webApps\/"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/, 'R042 webApps link missing');

  const modalStart = html.indexOf('id="help-modal"');
  const shareIdx = html.indexOf('id="help-share-btn"');
  assert.ok(modalStart > -1 && shareIdx > modalStart, 'R053 share button must live inside #help-modal');

  const extAssets = [...html.matchAll(/<(?:script|link|img)[^>]+(?:src|href)="(https?:\/\/[^"]+)"/gi)]
    .map(m => m[1])
    .filter(u => !u.startsWith('https://peterkuo.github.io/print-sheet/'));
  assert.deepEqual(extAssets, [], `Unexpected external runtime assets: ${extAssets.join(', ')}`);
});

test('offline.html matches build-offline output and contains zero external runtime requests', () => {
  const expected = offlineHTML();
  const actual = read('offline.html');
  assert.equal(actual, expected, 'offline.html is stale; run node tools/build-offline.mjs');
  assert.ok(!/serviceWorker|goatcounter|\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/i.test(actual), 'offline.html must not perform network/SW calls');
  const htmlUrls = [...actual.matchAll(/\b(?:href|src)\s*=\s*"([^"]+)"/gi)].map(m => m[1]);
  const badUrls = htmlUrls.filter(u => u !== 'https://peterkuo.github.io/webApps/');
  assert.deepEqual(badUrls, [], `Unexpected URLs in offline.html: ${badUrls.join(', ')}`);
});

test('locales.js has all 18 locales with complete key parity', () => {
  const code = read('locales.js');
  const ctx = { window: {}, location: { search: '' }, navigator: { languages: ['en'] } };
  vm.runInNewContext(code + '\nglobalThis._m = messages; globalThis._ln = LOCALE_NAMES;', ctx);
  const locales = Object.keys(ctx._ln);
  assert.equal(locales.length, 18);
  const enKeys = Object.keys(ctx._m.en);
  for (const loc of locales) {
    assert.ok(ctx._m[loc], `Missing locale dict: ${loc}`);
    for (const k of enKeys) {
      assert.equal(typeof ctx._m[loc][k], 'string', `Missing key ${loc}.${k}`);
      assert.ok(ctx._m[loc][k].trim().length > 0, `Empty key ${loc}.${k}`);
    }
  }
});

test('directory-names.json has 18 localized non-empty names', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  const keys = Object.keys(names);
  assert.equal(keys.length, 18);
  for (const k of keys) {
    assert.ok(typeof names[k] === 'string' && names[k].trim().length > 0, `Empty directory name: ${k}`);
  }
});

test('history/index.json is valid and every listed archive file exists', () => {
  const rows = JSON.parse(read('history/index.json'));
  assert.ok(Array.isArray(rows));
  for (const row of rows) {
    assert.match(row.version, /^v\d{3,}$/);
    assert.match(row.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(row.commit, /^[0-9a-f]{40}$/);
    assert.ok(existsSync(new URL(`../history/${row.version}.html`, import.meta.url)), `Missing archive ${row.version}.html`);
  }
});

test('CSS defines shared design tokens and prefers-reduced-motion', () => {
  const css = read('style.css');
  for (const token of ['--bg:', '--surface:', '--ink:', '--accent:', '--line:', '--radius:', '--tap-min:']) {
    assert.ok(css.includes(token), `Missing CSS token ${token}`);
  }
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'Missing prefers-reduced-motion media query');
  assert.ok(css.includes(':focus-visible'), 'Missing :focus-visible styling');
});

test('pdf-writer builds valid PDF 1.4 Blob with exact A4 mm-to-pt MediaBox', async () => {
  const code = read('pdf-writer.js');
  const ctx = { window: {}, Blob, Uint8Array, atob };
  vm.runInNewContext(code, ctx);
  const sampleJpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z';
  const blob = ctx.window.PrintSheetPdf.buildSingleImagePdf(sampleJpeg, 2480, 3508, 210, 297);
  assert.equal(blob.type, 'application/pdf');
  const text = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  assert.ok(text.startsWith('%PDF-1.4\n'), 'Must start with %PDF-1.4 header');
  assert.ok(text.includes('/MediaBox [0 0 595.28 841.89]'), 'A4 MediaBox must be 595.28 × 841.89 pt');
  assert.ok(text.trimEnd().endsWith('%%EOF'), 'Must end with %%EOF');
});

test('v003 REVIEW fixes: shared front/back slots, clean paper surface, 4x6 print lock, popover toast', () => {
  const html = read('index.html');
  const app = read('app.js');
  const css = read('style.css');
  assert.ok(!html.includes('id="paper-footer-mark"'), 'Redundant paper-footer-mark must be removed');
  assert.ok(html.indexOf('id="paper-meta"') < html.indexOf('id="paper-sheet"'), 'paper-meta must sit outside above paper-sheet');
  assert.ok(html.includes('id="slot-editor-bar"'), 'Contextual slot editor bar must exist');
  assert.ok(html.includes('popover="manual"'), 'R098 Top Layer popover toast must be enabled');
  assert.ok(!app.includes("id: 'id1'") && !app.includes("id: 'id2'"), 'id-passbook must share front/back slot IDs');
  assert.ok(app.includes('syncPrintPageRule') && css.includes('--print-w'), '4x6 print physical mm lock must be present');
});
