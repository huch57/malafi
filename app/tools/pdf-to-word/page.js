import ToolShell from '@/components/ToolShell';
import { OfficeConvert } from '@/components/AdvancedPdfTools';
export const metadata = { title: "PDF إلى Word | ملفّي", description: "حوّل PDF إلى مستند Word قابل للتعديل. قد تحتاج التنسيقات المعقدة إلى مراجعة." };
export default function Page() { return <ToolShell title="PDF إلى Word" description="حوّل PDF إلى مستند Word قابل للتعديل. قد تحتاج التنسيقات المعقدة إلى مراجعة." enText={{title:"PDF to Word",description:"Convert PDF to an editable Word document. Complex layouts may need review."}}><OfficeConvert outputFormat="docx" /></ToolShell>; }
