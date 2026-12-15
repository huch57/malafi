import ToolShell from '@/components/ToolShell';
import { SignatureTool } from '@/components/AdvancedPdfTools';
export const metadata = { title: "التوقيع الإلكتروني على PDF | ملفّي", description: "أضف توقيعًا مرئيًا مرسومًا إلى مستند PDF." };
export default function Page() { return <ToolShell title="التوقيع الإلكتروني على PDF" description="أضف توقيعًا مرئيًا مرسومًا إلى مستند PDF." enText={{title:"Sign PDF",description:"Add a hand-drawn visible signature to a PDF document."}}><SignatureTool /></ToolShell>; }
