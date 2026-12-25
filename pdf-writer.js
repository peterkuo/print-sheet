/**
 * Minimal zero-dependency PDF 1.4 writer for embedding a single 300 DPI JPEG
 * onto an exact physical-dimension page (in millimeters).
 */
(function (global) {
  'use strict';

  const MM_TO_PT = 72 / 25.4;

  function dataUrlToUint8Array(dataUrl) {
    const base64 = dataUrl.split(',')[1] || '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function encodeAscii(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i += 1) {
      out[i] = str.charCodeAt(i) & 0xff;
    }
    return out;
  }

  function concatChunks(chunks) {
    let total = 0;
    for (const c of chunks) total += c.length;
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.length;
    }
    return out;
  }

  function padOffset(num) {
    return String(num).padStart(10, '0');
  }

  /**
   * Build a single-page PDF Blob containing a full-bleed JPEG image at exact mm dimensions.
   * @param {string} jpegDataUrl - data:image/jpeg;base64,...
   * @param {number} pixelWidth - JPEG width in pixels
   * @param {number} pixelHeight - JPEG height in pixels
   * @param {number} pageWidthMm - Physical page width in mm
   * @param {number} pageHeightMm - Physical page height in mm
   * @returns {Blob}
   */
  function buildSingleImagePdf(jpegDataUrl, pixelWidth, pixelHeight, pageWidthMm, pageHeightMm) {
    const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
    const ptW = (pageWidthMm * MM_TO_PT).toFixed(2);
    const ptH = (pageHeightMm * MM_TO_PT).toFixed(2);

    const chunks = [];
    const offsets = [0]; // index 0 is free object 0
    let bytePos = 0;

    function pushBytes(arr) {
      chunks.push(arr);
      bytePos += arr.length;
    }

    function pushStr(str) {
      pushBytes(encodeAscii(str));
    }

    // Header + binary comment
    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    // 1: Catalog
    offsets.push(bytePos);
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    // 2: Pages
    offsets.push(bytePos);
    pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

    // 3: Page
    offsets.push(bytePos);
    pushStr(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] ` +
      `/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
    );

    // 4: Image XObject (DCTDecode / JPEG)
    offsets.push(bytePos);
    pushStr(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr('\nendstream\nendobj\n');

    // 5: Content stream
    const contentStream = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets.push(bytePos);
    pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

    // Cross-reference table
    const xrefStart = bytePos;
    pushStr(`xref\n0 ${offsets.length}\n`);
    pushStr('0000000000 65535 f \n');
    for (let i = 1; i < offsets.length; i += 1) {
      pushStr(`${padOffset(offsets[i])} 00000 n \n`);
    }

    // Trailer
    pushStr(
      `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
    );

    return new Blob([concatChunks(chunks)], { type: 'application/pdf' });
  }

  global.PrintSheetPdf = { buildSingleImagePdf };
})(window);
