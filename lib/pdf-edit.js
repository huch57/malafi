import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';

// "1-3,5" -> [0,1,2,4]. نص فارغ = كل الصفحات إذا allowAll.
export function parseRange(text, max, allowAll = false) {
  const t = (text || '').trim();
  if (!t) { if (allowAll) return Array.from({ length: max }, (_, i) => i); throw new Error('RANGE_EMPTY'); }
  const set = new Set();
  for (const part of t.split(',')) {
    const [a, b = a] = part.trim().split('-').map(Number);
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a || b > max) throw new Error('RANGE_INVALID');
    for (let p = a; p <= b; p++) set.add(p - 1);
  }
  return [...set].sort((x, y) => x - y);
}

const load = (bytes) => PDFDocument.load(bytes);

export async function rotatePdf(bytes, angle, indexes) {
  const doc = await load(bytes);
  const pages = doc.getPages();
  indexes.forEach((i) => pages[i].setRotation(degrees((pages[i].getRotation().angle + angle) % 360)));
  return doc.save();
}

export async function deletePages(bytes, indexes) {
  const doc = await load(bytes);
  if (indexes.length >= doc.getPageCount()) throw new Error('DELETE_ALL');
  [...indexes].sort((a, b) => b - a).forEach((i) => doc.removePage(i));
  return doc.save();
}

export async function numberPages(bytes, position = 'bottom-center') {
  const doc = await load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const total = doc.getPageCount();
  doc.getPages().forEach((page, i) => {
    const { width, height } = page.getSize();
    const label = `${i + 1} / ${total}`;
    const w = font.widthOfTextAtSize(label, 10);
    const x = position.endsWith('left') ? 28 : position.endsWith('right') ? width - w - 28 : (width - w) / 2;
    const y = position.startsWith('top') ? height - 28 : 20;
    page.drawText(label, { x, y, size: 10, font, color: rgb(0.2, 0.2, 0.2) });
  });
  return doc.save();
}

export async function watermarkPdf(bytes, text, opacity = 0.25) {
  if (!/^[\x20-\x7E\u00A0-\u00FF]+$/.test(text)) throw new Error('WATERMARK_CHARSET');
  const doc = await load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  doc.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    const size = Math.min(width, height) / 8;
    const tw = font.widthOfTextAtSize(text, size);
    const rad = Math.PI / 4;
    page.drawText(text, {
      x: width / 2 - (tw / 2) * Math.cos(rad), y: height / 2 - (tw / 2) * Math.sin(rad),
      size, font, color: rgb(0.5, 0.5, 0.5), opacity, rotate: degrees(45),
    });
  });
  return doc.save();
}

// علامة مائية من صورة PNG (تُستخدم للنص العربي: المتصفح يتولى ربط الحروف واتجاه الكتابة).
export async function watermarkPdfImage(bytes, png, opacity = 0.25) {
  const doc = await load(bytes);
  const img = await doc.embedPng(png);
  const rad = Math.PI / 4;
  doc.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    const w = Math.min(width, height) * 0.85; const h = (img.height / img.width) * w;
    page.drawImage(img, {
      x: width / 2 - ((w / 2) * Math.cos(rad) - (h / 2) * Math.sin(rad)),
      y: height / 2 - ((w / 2) * Math.sin(rad) + (h / 2) * Math.cos(rad)),
      width: w, height: h, rotate: degrees(45), opacity,
    });
  });
  return doc.save();
}
