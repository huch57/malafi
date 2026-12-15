import ToolShell from '@/components/ToolShell';
import { OfficeConvert } from '@/components/AdvancedPdfTools';
export const metadata = { title: "PDF إلى Excel | ملفّي", description: "حوّل محتوى PDF إلى جدول Excel. النتائج تعتمد على بنية الملف." };
export default function Page() { return <ToolShell title="PDF إلى Excel" description="حوّل محتوى PDF إلى جدول Excel. النتائج تعتمد على بنية الملف." enText={{title:"PDF to Excel",description:"Convert PDF content to an Excel workbook. Results depend on document structure."}}><OfficeConvert outputFormat="xlsx" /></ToolShell>; }
