import ToolShell from '@/components/ToolShell';
import { OfficeConvert } from '@/components/AdvancedPdfTools';
export const metadata = { title: "PowerPoint إلى PDF | ملفّي", description: "حوّل عروض PowerPoint إلى PDF." };
export default function Page() { return <ToolShell title="PowerPoint إلى PDF" description="حوّل عروض PowerPoint إلى PDF." enText={{title:"PowerPoint to PDF",description:"Convert PowerPoint presentations to PDF."}}><OfficeConvert outputFormat="pdf" /></ToolShell>; }
