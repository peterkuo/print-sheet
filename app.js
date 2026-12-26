(function () {
  'use strict';

  const PREFS_KEY = 'print-sheet:prefs:v1';
  const LANG_KEY = 'print-sheet:lang:v1';
  const SCHEMA_VERSION = 1;
  const PUBLIC_URL = 'https://peterkuo.github.io/print-sheet/';
  const TOAST_MS = 1800;
  const UNDO_TOAST_MS = 4500;

  const TEMPLATES = [
    {
      id: 'id-both',
      nameKey: 'tplIdBoth',
      paperLabel: 'A4',
      ratio: 'a4',
      pageW: 210,
      pageH: 297,
      pxW: 2480,
      pxH: 3508,
      metaKey: 'metaA4Exact',
      slots: [
        { id: 'front', labelKey: 'slotFront', dim: '85.6 × 54 mm', x: 62.2, y: 66, w: 85.6, h: 54, defaultFit: 'cover' },
        { id: 'back', labelKey: 'slotBack', dim: '85.6 × 54 mm', x: 62.2, y: 150, w: 85.6, h: 54, defaultFit: 'cover' }
      ]
    },
    {
      id: 'id-passbook',
      nameKey: 'tplIdPassbook',
      paperLabel: 'A4',
      ratio: 'a4',
      pageW: 210,
      pageH: 297,
      pxW: 2480,
      pxH: 3508,
      metaKey: 'metaA4Exact',
      slots: [
        { id: 'front', labelKey: 'slotFront', dim: '85.6 × 54 mm', x: 13.4, y: 44, w: 85.6, h: 54, defaultFit: 'cover' },
        { id: 'back', labelKey: 'slotBack', dim: '85.6 × 54 mm', x: 111.0, y: 44, w: 85.6, h: 54, defaultFit: 'cover' },
        { id: 'book', labelKey: 'slotBook', dim: '160 × 105 mm', x: 25, y: 124, w: 160, h: 105, defaultFit: 'contain' }
      ]
    },
    {
      id: 'receipts-4',
      nameKey: 'tplReceipts4',
      paperLabel: 'A4',
      ratio: 'a4',
      pageW: 210,
      pageH: 297,
      pxW: 2480,
      pxH: 3508,
      metaKey: 'metaA4Grid',
      slots: [
        { id: 'r1', labelKey: 'slotReceipt', labelNum: 1, dim: '90 × 126 mm', x: 12, y: 18, w: 90, h: 126, defaultFit: 'contain' },
        { id: 'r2', labelKey: 'slotReceipt', labelNum: 2, dim: '90 × 126 mm', x: 108, y: 18, w: 90, h: 126, defaultFit: 'contain' },
        { id: 'r3', labelKey: 'slotReceipt', labelNum: 3, dim: '90 × 126 mm', x: 12, y: 152, w: 90, h: 126, defaultFit: 'contain' },
        { id: 'r4', labelKey: 'slotReceipt', labelNum: 4, dim: '90 × 126 mm', x: 108, y: 152, w: 90, h: 126, defaultFit: 'contain' }
      ]
    },
    {
      id: 'photo-4x6',
      nameKey: 'tplPhoto4x6',
      paperLabel: '4×6',
      ratio: '4x6',
      pageW: 152.4,
      pageH: 101.6,
      pxW: 1800,
      pxH: 1200,
      metaKey: 'meta4x6',
      tiled2Inch: true,
      slots: [
        { id: 'portrait', labelKey: 'slotPortrait', dim: '35 × 45 mm × 8', x: 6.2, y: 5.8, w: 140, h: 90, defaultFit: 'cover' }
      ]
    }
  ];

  const state = {
    lang: 'en',
    manualLang: '',
    templateId: 'id-both',
    watermarkEnabled: false,
    watermarkText: '',
    watermarkCustom: false,
    watermarkAutoPausedForPhoto: false,
    bwEnabled: false,
    photos: {},
    lastCleared: null,
    activeSlotId: null,
    selectedSlotId: null,
    toastTimer: null,
    toastAction: null
  };

  const els = {
    versionBadge: document.getElementById('version-badge'),
    templateBarMobile: document.getElementById('template-bar-mobile'),
    templateBarDesktop: document.getElementById('template-bar-desktop'),
    paperStage: document.getElementById('paper-stage'),
    paperSheet: document.getElementById('paper-sheet'),
    paperMeta: document.getElementById('paper-meta'),
    paperSlots: document.getElementById('paper-slots'),
    slotEditorBar: document.getElementById('slot-editor-bar'),
    slotZoomOut: document.getElementById('slot-zoom-out'),
    slotZoomRange: document.getElementById('slot-zoom-range'),
    slotZoomIn: document.getElementById('slot-zoom-in'),
    slotResetBtn: document.getElementById('slot-reset-btn'),
    slotRotateBtn: document.getElementById('slot-rotate-btn'),
    slotFitBtn: document.getElementById('slot-fit-btn'),
    slotReplaceBtn: document.getElementById('slot-replace-btn'),
    slotRemoveBtn: document.getElementById('slot-remove-btn'),
    slotEditorClose: document.getElementById('slot-editor-close'),
    toggleWatermark: document.getElementById('toggle-watermark'),
    toggleBw: document.getElementById('toggle-bw'),
    watermarkDrawer: document.getElementById('watermark-drawer'),
    watermarkInput: document.getElementById('watermark-input'),
    watermarkPresets: document.getElementById('watermark-presets'),
    btnExportPdf: document.getElementById('btn-export-pdf'),
    btnExportPdfLabel: document.getElementById('btn-export-pdf-label'),
    btnExportJpg: document.getElementById('btn-export-jpg'),
    btnPrint: document.getElementById('btn-print'),
    btnClear: document.getElementById('btn-clear'),
    fileInput: document.getElementById('file-input'),
    toast: document.getElementById('toast'),
    toastText: document.getElementById('toast-text'),
    toastActionBtn: document.getElementById('toast-action-btn'),
    printOnlyContainer: document.getElementById('print-only-container'),
    printOnlyImg: document.getElementById('print-only-img'),
    helpBtn: document.getElementById('help-btn'),
    helpModal: document.getElementById('help-modal'),
    helpCloseBtn: document.getElementById('help-close-btn'),
    helpShareBtn: document.getElementById('help-share-btn'),
    shareFallback: document.getElementById('share-fallback'),
    shareFallbackInput: document.getElementById('share-fallback-input'),
    offlineLink: document.getElementById('offline'),
    langSelect: document.getElementById('language-select'),
    otherAppsLink: document.getElementById('other-apps-link'),
    errorBanner: document.getElementById('error-banner'),
    errorResetBtn: document.getElementById('error-reset-btn'),
    errorReloadBtn: document.getElementById('error-reload-btn'),
    errorDismissBtn: document.getElementById('error-dismiss-btn')
  };

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function safeStorageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  function safeStorageRemove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (_) {
      return false;
    }
  }

  function t(key) {
    const dict = messages[state.lang] || messages.en;
    return dict[key] !== undefined ? dict[key] : (messages.en[key] || key);
  }

  function getCurrentTemplate() {
    return TEMPLATES.find((tpl) => tpl.id === state.templateId) || TEMPLATES[0];
  }

  function parseStoredPrefs(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      // Accept legacy v001 payloads (no schemaVersion) and current schemaVersion === 1.
      const ver = parsed.schemaVersion === undefined ? 1 : parsed.schemaVersion;
      if (ver !== SCHEMA_VERSION) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function loadPrefs() {
    const storedLang = safeStorageGet(LANG_KEY) || '';
    state.manualLang = typeof storedLang === 'string' ? storedLang : '';

    const raw = safeStorageGet(PREFS_KEY);
    const parsed = parseStoredPrefs(raw);
    if (parsed) {
      if (TEMPLATES.some((tpl) => tpl.id === parsed.templateId)) {
        state.templateId = parsed.templateId;
      }
      if (typeof parsed.watermarkEnabled === 'boolean') {
        state.watermarkEnabled = parsed.watermarkEnabled;
      }
      if (typeof parsed.watermarkText === 'string' && parsed.watermarkText.trim()) {
        state.watermarkText = parsed.watermarkText.slice(0, 28);
        state.watermarkCustom = Boolean(parsed.watermarkCustom);
      }
      if (typeof parsed.bwEnabled === 'boolean') {
        state.bwEnabled = parsed.bwEnabled;
      }
    } else if (raw) {
      // Corrupted JSON or unknown schema: gracefully clear bad prefs instead of crashing.
      safeStorageRemove(PREFS_KEY);
    }

    state.lang = resolveLocale(state.manualLang);
    if (!state.watermarkCustom || !state.watermarkText) {
      state.watermarkText = t('preset1');
    }
  }

  function savePrefs() {
    try {
      const payload = JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        templateId: state.templateId,
        watermarkEnabled: state.watermarkEnabled,
        watermarkText: state.watermarkText,
        watermarkCustom: state.watermarkCustom,
        bwEnabled: state.bwEnabled
      });
      safeStorageSet(PREFS_KEY, payload);
    } catch (_) {}
  }

  function populateLanguageSelect() {
    els.langSelect.innerHTML = '';
    const autoOpt = document.createElement('option');
    autoOpt.value = '';
    autoOpt.textContent = t('autoLang');
    els.langSelect.appendChild(autoOpt);

    for (const [code, label] of Object.entries(LOCALE_NAMES)) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = label;
      els.langSelect.appendChild(opt);
    }
    els.langSelect.value = state.manualLang || '';
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('appName');

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', t('description'));
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', t('appName'));
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', t('description'));
    const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (appleTitle) appleTitle.setAttribute('content', t('appName'));
    const appNameMeta = document.querySelector('meta[name="application-name"]');
    if (appNameMeta) appNameMeta.setAttribute('content', t('appName'));

    document.querySelectorAll('[data-text]').forEach((el) => {
      const key = el.dataset.text;
      if (key) el.textContent = t(key);
    });

    els.helpBtn.setAttribute('aria-label', t('helpLabel'));
    els.helpCloseBtn.setAttribute('aria-label', t('closeLabel'));
    if (els.errorDismissBtn) els.errorDismissBtn.setAttribute('aria-label', t('closeLabel'));
    if (els.slotZoomOut) els.slotZoomOut.setAttribute('aria-label', t('zoomOutTitle'));
    if (els.slotZoomIn) els.slotZoomIn.setAttribute('aria-label', t('zoomInTitle'));
    if (els.slotRotateBtn) {
      els.slotRotateBtn.setAttribute('aria-label', t('rotateTitle'));
      els.slotRotateBtn.title = t('rotateTitle');
    }
    if (els.slotEditorClose) els.slotEditorClose.setAttribute('aria-label', t('closeLabel'));
    els.watermarkInput.placeholder = t('watermarkPlaceholder');
    if (els.otherAppsLink) {
      els.otherAppsLink.setAttribute('aria-label', t('otherAppsAria'));
    }

    document.getElementById('help-p1').innerHTML = t('helpP1');
    document.getElementById('help-p2').innerHTML = t('helpP2');
    document.getElementById('help-p3').innerHTML = t('helpP3');
    document.getElementById('help-p4').innerHTML = t('helpP4');
    document.getElementById('help-p5').innerHTML = t('helpP5');

    els.watermarkPresets.querySelectorAll('.chip-btn').forEach((btn) => {
      const key = btn.dataset.presetKey;
      if (key) btn.textContent = t(key);
    });

    populateLanguageSelect();
  }

  function hideToast() {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
    state.toastAction = null;
    els.toast.classList.remove('is-visible');
    if (els.toastActionBtn) els.toastActionBtn.hidden = true;
    if (typeof els.toast.hidePopover === 'function') {
      try {
        els.toast.hidePopover();
      } catch (_) {}
    }
  }

  function showToast(msg, options) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    const opts = options || {};
    const duration = typeof opts.duration === 'number' ? opts.duration : TOAST_MS;
    if (els.toastText) els.toastText.textContent = msg;
    else els.toast.textContent = msg;

    if (els.toastActionBtn) {
      if (opts.actionLabel && typeof opts.onAction === 'function') {
        els.toastActionBtn.textContent = opts.actionLabel;
        els.toastActionBtn.hidden = false;
        state.toastAction = opts.onAction;
      } else {
        els.toastActionBtn.hidden = true;
        state.toastAction = null;
      }
    }

    if (typeof els.toast.showPopover === 'function') {
      try {
        els.toast.showPopover();
      } catch (_) {}
    }
    els.toast.classList.add('is-visible');
    state.toastTimer = setTimeout(() => {
      hideToast();
      if (typeof opts.onExpire === 'function') opts.onExpire();
    }, duration);
  }

  function hasAnyPhotoInCurrentTemplate() {
    const tpl = getCurrentTemplate();
    return tpl.slots.some((s) => Boolean(state.photos[s.id]));
  }

  window.PrintSheetHasPhotos = () => Object.keys(state.photos).length > 0;

  function updateControlsUI() {
    const tpl = getCurrentTemplate();
    els.toggleWatermark.checked = state.watermarkEnabled;
    els.toggleBw.checked = state.bwEnabled;
    els.watermarkDrawer.hidden = !state.watermarkEnabled;
    if (els.watermarkInput.value !== state.watermarkText) {
      els.watermarkInput.value = state.watermarkText;
    }
    els.btnExportPdfLabel.textContent = `${t('exportPdfPrefix')} (${tpl.paperLabel})`;
    els.btnClear.disabled = !hasAnyPhotoInCurrentTemplate();
  }

  function switchTemplate(nextId) {
    if (state.templateId === nextId) return;
    const prevTpl = getCurrentTemplate();
    state.templateId = nextId;
    const nextTpl = getCurrentTemplate();

    // Auto-pause watermark when entering 4x6 portrait photo mode to avoid stamping faces.
    if (!prevTpl.tiled2Inch && nextTpl.tiled2Inch && state.watermarkEnabled) {
      state.watermarkEnabled = false;
      state.watermarkAutoPausedForPhoto = true;
      showToast(t('toastWatermarkPausedPhoto'), { duration: 3000 });
    } else if (prevTpl.tiled2Inch && !nextTpl.tiled2Inch && state.watermarkAutoPausedForPhoto) {
      state.watermarkEnabled = true;
      state.watermarkAutoPausedForPhoto = false;
    }

    if (state.selectedSlotId && !nextTpl.slots.some((s) => s.id === state.selectedSlotId)) {
      state.selectedSlotId = null;
    }
    savePrefs();
    renderAll();
  }

  function renderTemplateBars() {
    const containers = [els.templateBarMobile, els.templateBarDesktop];
    for (const container of containers) {
      container.innerHTML = '';
      for (const tpl of TEMPLATES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'template-btn';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', tpl.id === state.templateId ? 'true' : 'false');
        btn.dataset.templateId = tpl.id;
        btn.textContent = t(tpl.nameKey);
        btn.addEventListener('click', () => switchTemplate(tpl.id));
        container.appendChild(btn);
      }
    }
  }

  function drawPhotoInRect(ctx, entry, dx, dy, dw, dh, applyBw) {
    const img = entry.img;
    const rot = entry.rotate || 0;
    const isQuarterTurn = rot === 90 || rot === 270;
    const srcW = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
    const srcH = isQuarterTurn ? img.naturalWidth : img.naturalHeight;

    const baseScale = entry.fit === 'contain'
      ? Math.min(dw / srcW, dh / srcH)
      : Math.max(dw / srcW, dh / srcH);
    const zoom = clamp(typeof entry.zoom === 'number' ? entry.zoom : 1, 0.5, 3);
    const scale = baseScale * zoom;

    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const tx = clamp(typeof entry.offsetX === 'number' ? entry.offsetX : 0, -1.5, 1.5) * dw;
    const ty = clamp(typeof entry.offsetY === 'number' ? entry.offsetY : 0, -1.5, 1.5) * dh;

    ctx.save();
    ctx.beginPath();
    ctx.rect(dx, dy, dw, dh);
    ctx.clip();

    if (applyBw) {
      ctx.filter = 'grayscale(100%) contrast(1.28) brightness(1.06)';
    }

    ctx.translate(dx + dw / 2 + tx, dy + dh / 2 + ty);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  function drawWatermarkInRect(ctx, text, dx, dy, dw, dh) {
    const clean = (text || '').trim();
    if (!clean) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(dx, dy, dw, dh);
    ctx.clip();

    const fontSize = Math.max(12, Math.round(Math.min(dw, dh) * 0.13));
    ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
    ctx.fillStyle = 'rgba(44, 41, 37, 0.25)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.translate(dx + dw / 2, dy + dh / 2);
    ctx.rotate((-24 * Math.PI) / 180);

    const stepX = Math.max(ctx.measureText(clean).width + fontSize * 1.4, dw * 0.6);
    const stepY = fontSize * 2.4;
    const diag = Math.hypot(dw, dh);

    for (let y = -diag / 2; y <= diag / 2; y += stepY) {
      for (let x = -diag / 2; x <= diag / 2; x += stepX) {
        ctx.fillText(clean, x, y);
      }
    }
    ctx.restore();
  }

  function drawTiled2InchPhotos(ctx, entry, dx, dy, dw, dh, applyBw) {
    const cols = 4;
    const rows = 2;
    const cellW = dw / cols;
    const cellH = dh / rows;
    const gap = Math.max(2, dw * 0.004);

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(dx, dy, dw, dh);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const cx = dx + c * cellW + gap / 2;
        const cy = dy + r * cellH + gap / 2;
        const cw = cellW - gap;
        const ch = cellH - gap;
        drawPhotoInRect(ctx, entry, cx, cy, cw, ch, applyBw);
        if (state.watermarkEnabled && state.watermarkText.trim()) {
          drawWatermarkInRect(ctx, state.watermarkText, cx, cy, cw, ch);
        }
        ctx.strokeStyle = 'rgba(139, 115, 85, 0.35)';
        ctx.lineWidth = Math.max(1, dw * 0.0012);
        ctx.strokeRect(cx, cy, cw, ch);
      }
    }
    ctx.restore();
  }

  function renderSlotCanvas(canvas, slot, entry, tpl) {
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(160, Math.round((rect.width || 240) * ratio));
    const h = Math.max(100, Math.round((rect.height || 160) * ratio));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    if (tpl.tiled2Inch) {
      drawTiled2InchPhotos(ctx, entry, 0, 0, w, h, state.bwEnabled);
    } else {
      drawPhotoInRect(ctx, entry, 0, 0, w, h, state.bwEnabled);
      if (state.watermarkEnabled && state.watermarkText.trim()) {
        drawWatermarkInRect(ctx, state.watermarkText, 0, 0, w, h);
      }
    }
  }

  function slotDisplayLabel(slot) {
    const base = t(slot.labelKey);
    return slot.labelNum ? `${base} ${slot.labelNum}` : base;
  }

  function redrawSlotCanvas(slotId) {
    const tpl = getCurrentTemplate();
    const slot = tpl.slots.find((s) => s.id === slotId);
    const entry = state.photos[slotId];
    if (!slot || !entry) return;
    const slotEl = els.paperSlots.querySelector(`.sheet-slot[data-slot-id="${slotId}"]`);
    const canvas = slotEl && slotEl.querySelector('.slot-canvas');
    if (canvas) renderSlotCanvas(canvas, slot, entry, tpl);
  }

  function updateSlotEditorUI() {
    const tpl = getCurrentTemplate();
    const valid = state.selectedSlotId &&
      tpl.slots.some((s) => s.id === state.selectedSlotId) &&
      Boolean(state.photos[state.selectedSlotId]);

    if (!valid) {
      state.selectedSlotId = null;
    }

    els.paperSlots.querySelectorAll('.sheet-slot').forEach((el) => {
      el.classList.toggle('is-selected', Boolean(state.selectedSlotId && el.dataset.slotId === state.selectedSlotId));
    });

    if (!els.slotEditorBar) return;
    if (!state.selectedSlotId) {
      els.slotEditorBar.hidden = true;
      return;
    }

    const entry = state.photos[state.selectedSlotId];
    els.slotEditorBar.hidden = false;
    if (els.slotZoomRange) {
      els.slotZoomRange.value = String(Math.round(clamp(entry.zoom || 1, 0.5, 3) * 100));
    }
    if (els.slotFitBtn) {
      const isCover = entry.fit !== 'contain';
      els.slotFitBtn.textContent = isCover ? t('fitCoverShort') : t('fitContainShort');
      const fullTitle = isCover ? t('fitCoverTitle') : t('fitContainTitle');
      els.slotFitBtn.title = fullTitle;
      els.slotFitBtn.setAttribute('aria-label', fullTitle);
    }
  }

  function openSlotPicker(slotId) {
    state.activeSlotId = slotId;
    els.fileInput.value = '';
    els.fileInput.click();
  }

  function attachSlotInteractions(slotEl, slot, entry, tpl, canvas) {
    const pointers = new Map();
    let dragStart = null;
    let pinchStart = null;
    let moved = false;

    const getUnitSize = () => {
      const rect = slotEl.getBoundingClientRect();
      const unitW = Math.max(20, tpl.tiled2Inch ? rect.width / 4 : rect.width);
      const unitH = Math.max(20, tpl.tiled2Inch ? rect.height / 2 : rect.height);
      return { unitW, unitH };
    };

    const startPinch = () => {
      const pts = [...pointers.values()];
      if (pts.length < 2) return;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      pinchStart = {
        dist,
        zoom: entry.zoom || 1,
        midX,
        midY,
        offsetX: entry.offsetX || 0,
        offsetY: entry.offsetY || 0
      };
      dragStart = null;
    };

    slotEl.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      slotEl.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        moved = false;
        pinchStart = null;
        dragStart = {
          x: e.clientX,
          y: e.clientY,
          offsetX: entry.offsetX || 0,
          offsetY: entry.offsetY || 0
        };
      } else if (pointers.size === 2) {
        moved = true;
        startPinch();
      }
    });

    slotEl.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size >= 2 && pinchStart) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const { unitW, unitH } = getUnitSize();
        entry.zoom = clamp(pinchStart.zoom * (dist / pinchStart.dist), 0.5, 3);
        entry.offsetX = clamp(pinchStart.offsetX + (midX - pinchStart.midX) / unitW, -1.5, 1.5);
        entry.offsetY = clamp(pinchStart.offsetY + (midY - pinchStart.midY) / unitH, -1.5, 1.5);
        if (state.selectedSlotId !== slot.id) {
          state.selectedSlotId = slot.id;
        }
        updateSlotEditorUI();
        renderSlotCanvas(canvas, slot, entry, tpl);
        return;
      }

      if (pointers.size === 1 && dragStart) {
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        if (!moved && Math.hypot(dx, dy) > 4) {
          moved = true;
          slotEl.classList.add('is-dragging');
          if (state.selectedSlotId !== slot.id) {
            state.selectedSlotId = slot.id;
            updateSlotEditorUI();
          }
        }
        if (moved) {
          const { unitW, unitH } = getUnitSize();
          entry.offsetX = clamp(dragStart.offsetX + dx / unitW, -1.5, 1.5);
          entry.offsetY = clamp(dragStart.offsetY + dy / unitH, -1.5, 1.5);
          renderSlotCanvas(canvas, slot, entry, tpl);
        }
      }
    });

    const endPointer = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (slotEl.hasPointerCapture && slotEl.hasPointerCapture(e.pointerId)) {
        try {
          slotEl.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
      if (pointers.size < 2) pinchStart = null;
      if (pointers.size === 1) {
        const [rem] = pointers.values();
        dragStart = {
          x: rem.x,
          y: rem.y,
          offsetX: entry.offsetX || 0,
          offsetY: entry.offsetY || 0
        };
      }
      if (pointers.size === 0) {
        slotEl.classList.remove('is-dragging');
        if (!moved) {
          state.selectedSlotId = slot.id;
          updateSlotEditorUI();
        }
        dragStart = null;
      }
    };

    slotEl.addEventListener('pointerup', endPointer);
    slotEl.addEventListener('pointercancel', endPointer);

    slotEl.addEventListener('dblclick', (e) => {
      e.preventDefault();
      openSlotPicker(slot.id);
    });

    slotEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.0015);
      entry.zoom = clamp((entry.zoom || 1) * factor, 0.5, 3);
      state.selectedSlotId = slot.id;
      updateSlotEditorUI();
      renderSlotCanvas(canvas, slot, entry, tpl);
    }, { passive: false });
  }

  function renderPaper() {
    const tpl = getCurrentTemplate();
    els.paperSheet.dataset.ratio = tpl.ratio;
    els.paperMeta.textContent = t(tpl.metaKey);
    els.paperSlots.innerHTML = '';

    for (const slot of tpl.slots) {
      const label = slotDisplayLabel(slot);
      const slotEl = document.createElement('div');
      slotEl.className = 'sheet-slot' + (tpl.tiled2Inch ? ' photo-grid-slot' : '');
      slotEl.dataset.slotId = slot.id;
      slotEl.setAttribute('role', 'button');
      slotEl.setAttribute('tabindex', '0');
      slotEl.setAttribute('aria-label', `${label} (${slot.dim})`);

      slotEl.style.left = `${(slot.x / tpl.pageW) * 100}%`;
      slotEl.style.top = `${(slot.y / tpl.pageH) * 100}%`;
      slotEl.style.width = `${(slot.w / tpl.pageW) * 100}%`;
      slotEl.style.height = `${(slot.h / tpl.pageH) * 100}%`;

      const entry = state.photos[slot.id];

      if (entry) {
        slotEl.classList.add('has-image');
        const canvas = document.createElement('canvas');
        canvas.className = 'slot-canvas';
        slotEl.appendChild(canvas);
        attachSlotInteractions(slotEl, slot, entry, tpl, canvas);
        requestAnimationFrame(() => renderSlotCanvas(canvas, slot, entry, tpl));
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'slot-placeholder';
        const plus = document.createElement('span');
        plus.className = 'slot-plus';
        plus.textContent = '＋';
        const lbl = document.createElement('span');
        lbl.className = 'slot-label';
        lbl.textContent = label;
        const dim = document.createElement('span');
        dim.className = 'slot-dim';
        dim.textContent = slot.dim;
        placeholder.append(plus, lbl, dim);
        slotEl.appendChild(placeholder);

        slotEl.addEventListener('click', () => openSlotPicker(slot.id));
      }

      slotEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (state.photos[slot.id]) {
            state.selectedSlotId = slot.id;
            updateSlotEditorUI();
          } else {
            openSlotPicker(slot.id);
          }
        }
      });

      slotEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        slotEl.classList.add('is-dragover');
      });
      slotEl.addEventListener('dragleave', () => {
        slotEl.classList.remove('is-dragover');
      });
      slotEl.addEventListener('drop', (e) => {
        e.preventDefault();
        slotEl.classList.remove('is-dragover');
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
          loadFileIntoSlot(file, slot.id);
        }
      });

      els.paperSlots.appendChild(slotEl);
    }

    updateSlotEditorUI();
  }

  function loadFileIntoSlot(file, slotId) {
    const tpl = getCurrentTemplate();
    const slot = tpl.slots.find((s) => s.id === slotId);
    if (!slot) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.lastCleared = null;
        state.photos[slotId] = {
          img,
          rotate: 0,
          fit: slot.defaultFit || 'cover',
          zoom: 1,
          offsetX: 0,
          offsetY: 0
        };
        state.selectedSlotId = slotId;
        renderAll();
      };
      img.onerror = () => showToast(t('toastLoadError'));
      img.src = reader.result;
    };
    reader.onerror = () => showToast(t('toastLoadError'));
    reader.readAsDataURL(file);
  }

  function renderExportCanvas() {
    const tpl = getCurrentTemplate();
    const canvas = document.createElement('canvas');
    canvas.width = tpl.pxW;
    canvas.height = tpl.pxH;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, tpl.pxW, tpl.pxH);

    const scaleX = tpl.pxW / tpl.pageW;
    const scaleY = tpl.pxH / tpl.pageH;

    for (const slot of tpl.slots) {
      const entry = state.photos[slot.id];
      if (!entry) continue;

      const dx = Math.round(slot.x * scaleX);
      const dy = Math.round(slot.y * scaleY);
      const dw = Math.round(slot.w * scaleX);
      const dh = Math.round(slot.h * scaleY);

      if (tpl.tiled2Inch) {
        drawTiled2InchPhotos(ctx, entry, dx, dy, dw, dh, state.bwEnabled);
      } else {
        drawPhotoInRect(ctx, entry, dx, dy, dw, dh, state.bwEnabled);
        if (state.watermarkEnabled && state.watermarkText.trim()) {
          drawWatermarkInRect(ctx, state.watermarkText, dx, dy, dw, dh);
        }
        ctx.strokeStyle = 'rgba(139, 115, 85, 0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(dx, dy, dw, dh);
      }
    }

    return canvas;
  }

  function formatDateStamp() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}${m}${day}`;
  }

  function triggerDownload(blobOrUrl, filename) {
    const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (typeof blobOrUrl !== 'string') {
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  }

  function handleExportPdf() {
    if (!hasAnyPhotoInCurrentTemplate()) {
      showToast(t('toastNeedPhoto'));
      return;
    }
    const tpl = getCurrentTemplate();
    const canvas = renderExportCanvas();
    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const pdfBlob = window.PrintSheetPdf.buildSingleImagePdf(
      jpegDataUrl,
      tpl.pxW,
      tpl.pxH,
      tpl.pageW,
      tpl.pageH
    );
    triggerDownload(pdfBlob, `print-sheet-${tpl.id}-${formatDateStamp()}.pdf`);
    showToast(t('toastPdfDone'), {
      duration: 4200,
      actionLabel: t('shareShortBtn'),
      onAction: () => handleShare()
    });
  }

  function handleExportJpg() {
    if (!hasAnyPhotoInCurrentTemplate()) {
      showToast(t('toastNeedPhoto'));
      return;
    }
    const tpl = getCurrentTemplate();
    const canvas = renderExportCanvas();
    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    triggerDownload(jpegDataUrl, `print-sheet-${tpl.id}-${formatDateStamp()}.jpg`);
    showToast(t('toastJpgDone'));
  }

  function syncPrintPageRule(tpl) {
    let styleEl = document.getElementById('print-page-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'print-page-style';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: ${tpl.pageW}mm ${tpl.pageH}mm; margin: 0; } }`;
    if (els.printOnlyContainer) {
      els.printOnlyContainer.style.setProperty('--print-w', `${tpl.pageW}mm`);
      els.printOnlyContainer.style.setProperty('--print-h', `${tpl.pageH}mm`);
    }
  }

  function handlePrint() {
    if (!hasAnyPhotoInCurrentTemplate()) {
      showToast(t('toastNeedPhoto'));
      return;
    }
    const tpl = getCurrentTemplate();
    syncPrintPageRule(tpl);
    const canvas = renderExportCanvas();
    els.printOnlyImg.src = canvas.toDataURL('image/jpeg', 0.92);
    els.printOnlyImg.onload = () => {
      window.print();
    };
  }

  function handleClear() {
    const tpl = getCurrentTemplate();
    const snapshot = {};
    let count = 0;
    for (const slot of tpl.slots) {
      if (state.photos[slot.id]) {
        snapshot[slot.id] = state.photos[slot.id];
        delete state.photos[slot.id];
        count += 1;
      }
    }
    if (!count) return;
    state.selectedSlotId = null;
    state.lastCleared = snapshot;
    renderAll();
    showToast(t('toastCleared'), {
      duration: UNDO_TOAST_MS,
      actionLabel: t('toastUndo'),
      onAction: () => {
        if (!state.lastCleared) return;
        Object.assign(state.photos, state.lastCleared);
        state.lastCleared = null;
        renderAll();
        showToast(t('toastRestored'));
      },
      onExpire: () => {
        state.lastCleared = null;
      }
    });
  }

  function legacyCopyText(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand && document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  async function handleShare() {
    if (els.shareFallback) els.shareFallback.hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({
          title: t('appName'),
          text: t('shareText'),
          url: PUBLIC_URL
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(PUBLIC_URL);
        copied = true;
      } catch (_) {}
    }
    if (!copied) {
      copied = legacyCopyText(PUBLIC_URL);
    }

    if (copied) {
      showToast(t('toastLinkCopied'));
    } else if (els.shareFallback && els.shareFallbackInput) {
      els.shareFallbackInput.value = PUBLIC_URL;
      els.shareFallback.hidden = false;
      els.shareFallbackInput.focus();
      els.shareFallbackInput.select();
    }
  }

  function openHelp() {
    if (els.shareFallback) els.shareFallback.hidden = true;
    els.helpModal.hidden = false;
    els.helpCloseBtn.focus();
  }

  function closeHelp() {
    els.helpModal.hidden = true;
    els.helpBtn.focus();
  }

  function showErrorBanner() {
    if (!els.errorBanner) return;
    els.errorBanner.hidden = false;
  }

  function setupGlobalErrorHandlers() {
    if (els.errorResetBtn) {
      els.errorResetBtn.addEventListener('click', () => {
        safeStorageRemove(PREFS_KEY);
        safeStorageRemove(LANG_KEY);
        location.reload();
      });
    }
    if (els.errorReloadBtn) {
      els.errorReloadBtn.addEventListener('click', () => location.reload());
    }
    if (els.errorDismissBtn) {
      els.errorDismissBtn.addEventListener('click', () => {
        if (els.errorBanner) els.errorBanner.hidden = true;
      });
    }
    window.addEventListener('error', (event) => {
      if (event && event.message && /ResizeObserver loop/i.test(event.message)) return;
      if (event && event.target && event.target !== window) return;
      showErrorBanner();
    });
    window.addEventListener('unhandledrejection', () => {
      showErrorBanner();
    });
  }

  function renderAll() {
    applyTranslations();
    renderTemplateBars();
    renderPaper();
    updateControlsUI();
  }

  function bindEvents() {
    els.fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file && state.activeSlotId) {
        loadFileIntoSlot(file, state.activeSlotId);
      }
    });

    els.toggleWatermark.addEventListener('change', () => {
      state.watermarkEnabled = els.toggleWatermark.checked;
      state.watermarkAutoPausedForPhoto = false;
      savePrefs();
      updateControlsUI();
      renderPaper();
    });

    els.toggleBw.addEventListener('change', () => {
      state.bwEnabled = els.toggleBw.checked;
      savePrefs();
      renderPaper();
    });

    els.watermarkInput.addEventListener('input', () => {
      state.watermarkText = els.watermarkInput.value;
      state.watermarkCustom = true;
      savePrefs();
      renderPaper();
    });

    els.watermarkPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip-btn');
      if (!btn) return;
      const key = btn.dataset.presetKey;
      state.watermarkText = key ? t(key) : t('preset1');
      state.watermarkCustom = true;
      els.watermarkInput.value = state.watermarkText;
      savePrefs();
      renderPaper();
    });

    els.langSelect.addEventListener('change', () => {
      state.manualLang = els.langSelect.value;
      if (state.manualLang) safeStorageSet(LANG_KEY, state.manualLang);
      else safeStorageRemove(LANG_KEY);
      try {
        if (location.protocol !== 'file:' && history.replaceState) {
          const u = new URL(location.href);
          if (u.searchParams.has('lang')) {
            u.searchParams.delete('lang');
            history.replaceState(history.state, '', u.href);
          }
        }
      } catch (_) {}
      state.lang = resolveLocale(state.manualLang);
      if (!state.watermarkCustom) {
        state.watermarkText = t('preset1');
      }
      renderAll();
    });

    const getSelectedEntry = () => (state.selectedSlotId ? state.photos[state.selectedSlotId] : null);

    if (els.slotZoomOut) {
      els.slotZoomOut.addEventListener('click', () => {
        const entry = getSelectedEntry();
        if (!entry) return;
        entry.zoom = clamp(Math.round(((entry.zoom || 1) - 0.1) * 100) / 100, 0.5, 3);
        updateSlotEditorUI();
        redrawSlotCanvas(state.selectedSlotId);
      });
    }

    if (els.slotZoomIn) {
      els.slotZoomIn.addEventListener('click', () => {
        const entry = getSelectedEntry();
        if (!entry) return;
        entry.zoom = clamp(Math.round(((entry.zoom || 1) + 0.1) * 100) / 100, 0.5, 3);
        updateSlotEditorUI();
        redrawSlotCanvas(state.selectedSlotId);
      });
    }

    if (els.slotZoomRange) {
      els.slotZoomRange.addEventListener('input', () => {
        const entry = getSelectedEntry();
        if (!entry) return;
        entry.zoom = clamp(Number(els.slotZoomRange.value) / 100, 0.5, 3);
        redrawSlotCanvas(state.selectedSlotId);
      });
    }

    if (els.slotResetBtn) {
      els.slotResetBtn.addEventListener('click', () => {
        const entry = getSelectedEntry();
        if (!entry) return;
        entry.zoom = 1;
        entry.offsetX = 0;
        entry.offsetY = 0;
        updateSlotEditorUI();
        redrawSlotCanvas(state.selectedSlotId);
      });
    }

    if (els.slotRotateBtn) {
      els.slotRotateBtn.addEventListener('click', () => {
        const entry = getSelectedEntry();
        if (!entry) return;
        entry.rotate = ((entry.rotate || 0) + 90) % 360;
        redrawSlotCanvas(state.selectedSlotId);
      });
    }

    if (els.slotFitBtn) {
      els.slotFitBtn.addEventListener('click', () => {
        const entry = getSelectedEntry();
        if (!entry) return;
        entry.fit = entry.fit === 'cover' ? 'contain' : 'cover';
        entry.zoom = 1;
        entry.offsetX = 0;
        entry.offsetY = 0;
        updateSlotEditorUI();
        redrawSlotCanvas(state.selectedSlotId);
      });
    }

    if (els.slotReplaceBtn) {
      els.slotReplaceBtn.addEventListener('click', () => {
        if (state.selectedSlotId) openSlotPicker(state.selectedSlotId);
      });
    }

    if (els.slotRemoveBtn) {
      els.slotRemoveBtn.addEventListener('click', () => {
        const slotId = state.selectedSlotId;
        if (!slotId || !state.photos[slotId]) return;
        const removed = state.photos[slotId];
        delete state.photos[slotId];
        state.selectedSlotId = null;
        state.lastCleared = { [slotId]: removed };
        renderAll();
        showToast(t('toastPhotoRemoved'), {
          duration: UNDO_TOAST_MS,
          actionLabel: t('toastUndo'),
          onAction: () => {
            if (!state.lastCleared) return;
            Object.assign(state.photos, state.lastCleared);
            state.lastCleared = null;
            state.selectedSlotId = slotId;
            renderAll();
            showToast(t('toastRestored'));
          },
          onExpire: () => {
            state.lastCleared = null;
          }
        });
      });
    }

    if (els.slotEditorClose) {
      els.slotEditorClose.addEventListener('click', () => {
        state.selectedSlotId = null;
        updateSlotEditorUI();
      });
    }

    document.addEventListener('click', (e) => {
      if (!state.selectedSlotId) return;
      if (e.target.closest('.sheet-slot') || e.target.closest('#slot-editor-bar')) return;
      state.selectedSlotId = null;
      updateSlotEditorUI();
    });

    els.btnExportPdf.addEventListener('click', handleExportPdf);
    els.btnExportJpg.addEventListener('click', handleExportJpg);
    els.btnPrint.addEventListener('click', handlePrint);
    els.btnClear.addEventListener('click', handleClear);

    if (els.toastActionBtn) {
      els.toastActionBtn.addEventListener('click', () => {
        const fn = state.toastAction;
        if (typeof fn === 'function') fn();
      });
    }

    if (els.helpShareBtn) {
      els.helpShareBtn.addEventListener('click', handleShare);
    }

    els.helpBtn.addEventListener('click', openHelp);
    els.helpCloseBtn.addEventListener('click', closeHelp);
    els.helpModal.addEventListener('click', (e) => {
      if (e.target === els.helpModal) closeHelp();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.helpModal.hidden) {
        closeHelp();
        return;
      }
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      const typing = target && (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      );
      if (!typing && e.key === '?' && els.helpModal.hidden) {
        e.preventDefault();
        openHelp();
      }
    });
  }

  function init() {
    setupGlobalErrorHandlers();
    const releaseStr = typeof RELEASE === 'string' ? RELEASE : 'v003';
    els.versionBadge.innerHTML = `${releaseStr} <span class="author-tag">by TaiOne</span>`;
    if (els.offlineLink) {
      els.offlineLink.setAttribute('download', `print-sheet-${releaseStr}.html`);
    }
    loadPrefs();
    bindEvents();
    renderAll();
  }

  init();
})();
