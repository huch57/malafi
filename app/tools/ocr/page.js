import ToolShell from '@/components/ToolShell';
import { OcrTool } from '@/components/AdvancedPdfTools';
export const metadata = { title: "استخراج النص OCR | ملفّي", description: "استخرج النص العربي والإنجليزي من الصور وملفات PDF الممسوحة ضوئيًا." };
export default function Page() { return <ToolShell title="استخراج النص OCR" description="استخرج النص العربي والإنجليزي من الصور وملفات PDF الممسوحة ضوئيًا." enText={{title:"OCR text extraction",description:"Extract Arabic and English text from images and scanned PDFs."}}><OcrTool /></ToolShell>; }
