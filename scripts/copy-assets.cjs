const fs = require('fs');
const path = require('path');
function findFile(root, names, maxDepth = 5, depth = 0) {
  if (!fs.existsSync(root) || depth > maxDepth) return null;
  for (const name of names) { const candidate = path.join(root, name); if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate; }
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'node_modules') continue;
    const found = findFile(path.join(root, entry.name), names, maxDepth, depth + 1); if (found) return found;
  }
  return null;
}
function copy(source, destination, required = false) {
  if (!source) { console.warn(`Malafi asset not found: ${destination}`); if (required) process.exitCode = 1; return; }
  fs.mkdirSync(path.dirname(destination), { recursive: true }); fs.copyFileSync(source, destination);
}
const root = process.cwd();
copy(findFile(path.join(root, 'node_modules/pdfjs-dist'), ['pdf.worker.min.mjs']), path.join(root, 'public/pdf.worker.min.mjs'), true);
copy(findFile(path.join(root, 'node_modules/@matbee/libreoffice-converter'), ['browser.worker.global.js']), path.join(root, 'public/dist/browser.worker.js'), true);

copy(findFile(path.join(root, 'node_modules/@matbee/libreoffice-converter'), ['soffice.js']), path.join(root, 'public/wasm/soffice.js'), true);
copy(findFile(path.join(root, 'node_modules/@matbee/libreoffice-converter'), ['soffice.worker.js']), path.join(root, 'public/wasm/soffice.worker.js'), true);
for (const name of ['browser-qpdf.js', 'qpdf-core.js', 'qpdf-core.wasm']) {
  copy(findFile(path.join(root, 'node_modules/@wasm-zoo/qpdf'), [name]), path.join(root, 'public/qpdf', name), true);
}
