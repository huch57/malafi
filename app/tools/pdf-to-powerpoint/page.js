import ToolShell from '@/components/ToolShell';
import { OfficeConvert } from '@/components/AdvancedPdfTools';
export const metadata = { title: "PDF إلى PowerPoint | ملفّي", description: "حوّل PDF إلى عرض PowerPoint قابل للتحرير، وقد يختلف التنسيق." };
export default function Page() { return <ToolShell title="PDF إلى PowerPoint" description="حوّل PDF إلى عرض PowerPoint قابل للتحرير، وقد يختلف التنسيق." enText={{title:"PDF to PowerPoint",description:"Convert PDF to an editable PowerPoint. Layout may vary."}}><OfficeConvert outputFormat="pptx" /></ToolShell>; }
