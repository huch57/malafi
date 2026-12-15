import JSZip from 'jszip';

const AR = /[\u0590-\u08FF\uFB50-\uFEFF]/g;
export const isRtl = (s) => (s.match(AR) || []).length > (s.match(/[A-Za-z]/g) || []).length;
const esc = (s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// يستخرج عناصر النص لكل صفحة. pdfjs يُمرَّر من الخارج (المتصفح أو الاختبار).
export async function extractPages(pdfjs, data, maxPages = 300) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(data) }).promise;
  if (doc.numPages > maxPages) throw new Error('TOO_MANY_PAGES');
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) { const tc = await (await doc.getPage(n)).getTextContent(); pages.push(tc.items.filter((i) => 'str' in i)); }
  return pages;
}

// يجمع العناصر في أسطر حسب الإحداثي الرأسي، ويرتّب كل سطر حسب اتجاهه.
export function groupLines(items) {
  const its = items.filter((i) => i.str && i.str.trim()).map((i) => ({ str: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0, h: Math.abs(i.height) || Math.abs(i.transform[3]) || 10 })).sort((a, b) => b.y - a.y);
  const rows = [];
  for (const it of its) { const r = rows[rows.length - 1]; if (r && Math.abs(r.y - it.y) <= Math.max(2, 0.5 * Math.min(r.h, it.h))) r.items.push(it); else rows.push({ y: it.y, h: it.h, items: [it] }); }
  return rows.map((r) => {
    const rtl = isRtl(r.items.map((i) => i.str).join(' '));
    r.items.sort((a, b) => (rtl ? b.x - a.x : a.x - b.x));
    return { y: r.y, h: r.h, rtl, items: r.items, x0: Math.min(...r.items.map((i) => i.x)), x1: Math.max(...r.items.map((i) => i.x + i.w)) };
  });
}

const gapOf = (line, a, b) => (line.rtl ? a.x - (b.x + b.w) : b.x - (a.x + a.w));
const clean = (s) => s.replace(/\s+/g, ' ').trim();

export function lineText(line) {
  let out = '';
  line.items.forEach((it, i) => { if (i && gapOf(line, line.items[i - 1], it) > 0.25 * line.h) out += ' '; out += it.str; });
  return clean(out);
}

// يدمج الأسطر المتتالية في فقرات عندما يكون السطر السابق ممتداً حتى الهامش.
export function toParagraphs(lines) {
  const maxW = Math.max(1, ...lines.map((l) => l.x1 - l.x0));
  const out = []; let cur = null; let prev = null;
  for (const l of lines) {
    const text = lineText(l); if (!text) continue;
    const wrap = cur && prev && prev.y - l.y <= 1.8 * Math.max(prev.h, l.h) && prev.x1 - prev.x0 >= 0.8 * maxW && prev.rtl === l.rtl;
    if (wrap) cur.text += ' ' + text; else { cur = { text, rtl: l.rtl }; out.push(cur); }
    prev = l;
  }
  return out;
}

// يقسم كل سطر إلى خلايا عند الفراغات الكبيرة (للجداول).
export function toRows(lines) {
  return lines.map((l) => {
    const cells = []; let cur = '';
    l.items.forEach((it, i) => {
      const g = i ? gapOf(l, l.items[i - 1], it) : 0;
      if (i && g > 1.5 * l.h) { cells.push(clean(cur)); cur = ''; } else if (i && g > 0.25 * l.h) cur += ' ';
      cur += it.str;
    });
    cells.push(clean(cur));
    return { cells: cells.filter(Boolean), rtl: l.rtl };
  }).filter((r) => r.cells.length);
}

const CT = (extra) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${extra}</Types>`;
const RELS = (type, target) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/></Relationships>`;

// pages: Array<Array<{text, rtl}>> -> DOCX
export async function buildDocx(pages) {
  const body = pages.map((paras, pi) => paras.map((p) => `<w:p><w:pPr>${p.rtl ? '<w:bidi/>' : ''}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${p.rtl ? '<w:rtl/>' : ''}<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${esc(p.text)}</w:t></w:r></w:p>`).join('') + (pi < pages.length - 1 ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '')).join('');
  const zip = new JSZip();
  zip.file('[Content_Types].xml', CT('<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'));
  zip.file('_rels/.rels', RELS('officeDocument', 'word/document.xml'));
  zip.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

const col = (n) => { let s = ''; for (n += 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };

// rows: Array<string[]> -> XLSX (ورقة واحدة؛ rtl يعكس اتجاه الورقة)
export async function buildXlsx(rows, rtl = false) {
  const sheet = rows.map((cells, r) => `<row r="${r + 1}">${cells.map((v, c) => /^-?(0|[1-9]\d{0,13})(\.\d{1,10})?$/.test(v) ? `<c r="${col(c)}${r + 1}"><v>${v}</v></c>` : `<c r="${col(c)}${r + 1}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`).join('')}</row>`).join('');
  const zip = new JSZip();
  zip.file('[Content_Types].xml', CT('<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'));
  zip.file('_rels/.rels', RELS('officeDocument', 'xl/workbook.xml'));
  zip.file('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>');
  zip.file('xl/_rels/workbook.xml.rels', RELS('worksheet', 'worksheets/sheet1.xml'));
  zip.file('xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${rtl ? ' rightToLeft="1"' : ''}/></sheetViews><sheetData>${sheet}</sheetData></worksheet>`);
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

// pages: [{data:'data:image/jpeg;base64,..', w, h}] (w,h بالنقاط) -> PPTX، شريحة لكل صفحة
export async function buildPptx(PptxGenJS, pages, outputType = 'blob') {
  const pptx = new PptxGenJS(); const W = pages[0].w / 72; const H = pages[0].h / 72;
  pptx.defineLayout({ name: 'PDF_PAGE', width: W, height: H }); pptx.layout = 'PDF_PAGE';
  for (const p of pages) {
    const k = Math.min(W / (p.w / 72), H / (p.h / 72)); const w = (p.w / 72) * k; const h = (p.h / 72) * k;
    pptx.addSlide().addImage({ data: p.data.replace(/^data:/, ''), x: (W - w) / 2, y: (H - h) / 2, w, h });
  }
  return pptx.write({ outputType });
}
