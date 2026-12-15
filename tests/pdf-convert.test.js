import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { createRequire } from 'node:module';
const PptxGenJS = createRequire(import.meta.url)('pptxgenjs');
import { PDFDocument, StandardFonts } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { extractPages, groupLines, toParagraphs, toRows, buildDocx, buildXlsx, buildPptx, isRtl } from '../lib/pdf-convert.js';

const item = (str, x, y, w = 40, h = 12) => ({ str, width: w, height: h, transform: [h, 0, 0, h, x, y] });
async function samplePdf() {
  const d = await PDFDocument.create(); const f = await d.embedFont(StandardFonts.Helvetica); const p = d.addPage([400, 300]);
  [['Name', 'Age', 'City'], ['Sara', '31', 'Riyadh'], ['Omar', '28', 'Jeddah']].forEach((row, r) => row.forEach((t, c) => p.drawText(t, { x: 40 + c * 120, y: 250 - r * 24, size: 12, font: f })));
  p.drawText('Total 2 people', { x: 40, y: 150, size: 12, font: f });
  return d.save();
}

test('extract a real PDF into rows, paragraphs, XLSX and DOCX', async () => {
  const pages = await extractPages(pdfjs, await samplePdf());
  const lines = groupLines(pages[0]);
  assert.equal(lines.length, 4);
  const rows = toRows(lines).map((r) => r.cells);
  assert.deepEqual(rows[0], ['Name', 'Age', 'City']); assert.deepEqual(rows[1], ['Sara', '31', 'Riyadh']);
  const xlsx = await JSZip.loadAsync(await buildXlsx(rows));
  const sheet = await xlsx.file('xl/worksheets/sheet1.xml').async('string');
  assert.match(sheet, /<c r="B2"><v>31<\/v><\/c>/); assert.match(sheet, />Riyadh</);
  const docx = await JSZip.loadAsync(await buildDocx([toParagraphs(lines)]));
  assert.match(await docx.file('word/document.xml').async('string'), /Sara/);
});

test('Arabic lines: RTL order, bidi paragraphs, RTL sheet', async () => {
  const items = [item('مرحبا', 300, 200, 50), item('بالعالم', 240, 200, 50), item('الاسم', 300, 170, 40), item('العمر', 120, 170, 40)];
  const lines = groupLines(items);
  assert.equal(lines[0].rtl, true);
  assert.equal(toParagraphs(lines)[0].text, 'مرحبا بالعالم');
  assert.deepEqual(toRows(lines)[1].cells, ['الاسم', 'العمر']);
  const doc = await (await JSZip.loadAsync(await buildDocx([toParagraphs(lines)]))).file('word/document.xml').async('string');
  assert.match(doc, /<w:bidi\/>/); assert.match(doc, /<w:rtl\/>/);
  const sh = await (await JSZip.loadAsync(await buildXlsx([['الاسم', 'العمر']], true))).file('xl/worksheets/sheet1.xml').async('string');
  assert.match(sh, /rightToLeft="1"/); assert.equal(isRtl('hello'), false);
});

test('wrapped lines merge into one paragraph; short line starts a new one', () => {
  const lines = groupLines([item('first line of text that fills the whole width', 40, 200, 320), item('continues here', 40, 186, 90), item('New paragraph', 40, 150, 90)]);
  const p = toParagraphs(lines);
  assert.equal(p.length, 2); assert.match(p[0].text, /fills the whole width continues here/);
});

test('XML special characters are escaped', async () => {
  const x = await (await JSZip.loadAsync(await buildDocx([[{ text: 'a < b & "c"', rtl: false }]]))).file('word/document.xml').async('string');
  assert.match(x, /a &lt; b &amp; &quot;c&quot;/);
});

test('PPTX has one slide per page', async () => {
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const buf = await buildPptx(PptxGenJS, [{ data: png, w: 595, h: 842 }, { data: png, w: 842, h: 595 }], 'nodebuffer');
  const z = await JSZip.loadAsync(buf);
  assert.ok(z.file('ppt/slides/slide1.xml') && z.file('ppt/slides/slide2.xml')); assert.equal(z.file('ppt/slides/slide3.xml'), null);
});
