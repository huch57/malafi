import ToolShell from '@/components/ToolShell';
import { OfficeConvert } from '@/components/AdvancedPdfTools';
export const metadata = { title: "Word إلى PDF | ملفّي", description: "حوّل ملفات Word إلى PDF باستخدام محرك LibreOffice عند الطلب." };
export default function Page() { return <ToolShell title="Word إلى PDF" description="حوّل ملفات Word إلى PDF باستخدام محرك LibreOffice عند الطلب." enText={{title:"Word to PDF",description:"Convert Word documents to PDF using LibreOffice on demand."}}><OfficeConvert outputFormat="pdf" /></ToolShell>; }
