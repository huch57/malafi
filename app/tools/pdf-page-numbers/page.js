import C from '@/components/PdfEdit';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: "إضافة أرقام الصفحات | ملفّي", description: "أضف ترقيماً (1 / 10) إلى صفحات PDF." };
export default function Page() { return <ToolShell title="إضافة أرقام الصفحات" description="أضف ترقيماً (1 / 10) إلى صفحات PDF." steps={["اختر ملف PDF.", "اختر مكان الرقم.", "حمّل الملف المرقّم."]} faqs={[{"q": "هل الأرقام عربية؟", "a": "الأرقام لاتينية (1, 2, 3)."}]} enText={{"title": "Add page numbers", "description": "Add numbering (1 / 10) to PDF pages.", "steps": ["Choose a PDF.", "Pick the number position.", "Download the numbered file."], "faqs": [{"q": "Which digits are used?", "a": "Latin digits (1, 2, 3)."}]}}><C mode="pdf-page-numbers"/></ToolShell>; }
