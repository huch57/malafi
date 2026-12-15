import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { parseRange, rotatePdf, deletePages, numberPages, watermarkPdf } from '../lib/pdf-edit.js';

const make = async (n) => { const d = await PDFDocument.create(); for (let i = 0; i < n; i++) d.addPage([300, 400]); return d.save(); };
const pages = async (b) => (await PDFDocument.load(b)).getPageCount();

test('parseRange', () => {
  assert.deepEqual(parseRange('1-3,5', 5), [0, 1, 2, 4]);
  assert.deepEqual(parseRange('', 3, true), [0, 1, 2]);
  assert.throws(() => parseRange('6', 5)); assert.throws(() => parseRange('3-1', 5)); assert.throws(() => parseRange('', 5));
});
test('rotate', async () => {
  const out = await PDFDocument.load(await rotatePdf(await make(3), 90, [1]));
  assert.equal(out.getPage(1).getRotation().angle, 90); assert.equal(out.getPage(0).getRotation().angle, 0);
});
test('delete', async () => {
  assert.equal(await pages(await deletePages(await make(4), [0, 2])), 2);
  await assert.rejects(deletePages(await make(2), [0, 1]));
});
test('numbers + watermark keep page count', async () => {
  assert.equal(await pages(await numberPages(await make(3), 'top-right')), 3);
  assert.equal(await pages(await watermarkPdf(await make(2), 'DRAFT')), 2);
  await assert.rejects(watermarkPdf(await make(1), 'مسودة'));
});

import { watermarkPdfImage } from '../lib/pdf-edit.js';
test('image watermark', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  assert.equal(await pages(await watermarkPdfImage(await make(2), png)), 2);
});
