import test from 'node:test';
import assert from 'node:assert/strict';
import { numberToArabicWords, normalizeDigits } from '../lib/number-to-words.js';

test('normalizes Arabic and Persian digits', () => {
  assert.equal(normalizeDigits('١٢٣'), '123');
  assert.equal(normalizeDigits('۱۲۳'), '123');
});

test('converts required integer cases', () => {
  const cases = new Map([
    ['0', 'صفر'], ['1', 'واحد'], ['2', 'اثنان'], ['10', 'عشرة'],
    ['11', 'أحد عشر'], ['12', 'اثنا عشر'], ['21', 'واحد وعشرون'],
    ['100', 'مئة'], ['200', 'مئتان'], ['1000', 'ألف'],
    ['2000', 'ألفان'], ['10000', 'عشرة آلاف'], ['1000000', 'مليون'],
  ]);
  for (const [input, expected] of cases) assert.equal(numberToArabicWords(input), expected, input);
});

test('supports feminine forms and decimal digits', () => {
  assert.equal(numberToArabicWords('1', { feminine: true }), 'واحدة');
  assert.equal(numberToArabicWords('2', { feminine: true }), 'اثنتان');
  assert.equal(numberToArabicWords('21', { feminine: true }), 'واحدة وعشرون');
  assert.equal(numberToArabicWords('12', { feminine: true }), 'اثنتا عشرة');
  assert.equal(numberToArabicWords('12.05'), 'اثنا عشر فاصلة صفر وخمسة');
});

test('rejects invalid and out-of-range input', () => {
  assert.throws(() => numberToArabicWords('abc'));
  assert.throws(() => numberToArabicWords('1000000000000'));
  assert.throws(() => numberToArabicWords('1.1234567'));
});

test('inflects dual forms for nominative versus accusative/genitive', () => {
  assert.equal(numberToArabicWords('2', { grammaticalCase: 'nominative' }), 'اثنان');
  assert.equal(numberToArabicWords('2', { grammaticalCase: 'accusative' }), 'اثنين');
  assert.equal(numberToArabicWords('2', { feminine: true, grammaticalCase: 'genitive' }), 'اثنتين');
  assert.equal(numberToArabicWords('12', { grammaticalCase: 'genitive' }), 'اثني عشر');
  assert.equal(numberToArabicWords('12', { feminine: true, grammaticalCase: 'accusative' }), 'اثنتي عشرة');
  assert.equal(numberToArabicWords('200', { grammaticalCase: 'accusative' }), 'مئتين');
  assert.equal(numberToArabicWords('2000', { grammaticalCase: 'genitive' }), 'ألفين');
});
