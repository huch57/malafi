export const MAX_FILE_SIZE = 40 * 1024 * 1024;
export const MAX_TOTAL_SIZE = 100 * 1024 * 1024;

export function validatePdfFile(file) {
  if (!file) throw new Error('اختر ملفاً أولاً.');
  const isPdf = file.type === 'application/pdf' || file.name?.toLowerCase().endsWith('.pdf');
  if (!isPdf) throw new Error(`الملف «${file.name}» ليس ملف PDF.`);
  if (file.size === 0) throw new Error(`الملف «${file.name}» فارغ.`);
  if (file.size > MAX_FILE_SIZE) throw new Error(`حجم «${file.name}» يتجاوز الحد المسموح (40 MB).`);
}

export function validateImageFile(file) {
  if (!file || !['image/jpeg', 'image/png'].includes(file.type)) {
    throw new Error('اختر صور PNG أو JPG فقط.');
  }
  if (!file.size || file.size > MAX_FILE_SIZE) throw new Error('حجم الصورة غير صالح أو يتجاوز 40 MB.');
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
