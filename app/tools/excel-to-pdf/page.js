import ToolShell from '@/components/ToolShell';
import { OfficeConvert } from '@/components/AdvancedPdfTools';
export const metadata = { title: "Excel إلى PDF | ملفّي", description: "حوّل جداول Excel إلى PDF. راجعي إعدادات الصفحات بعد التحويل." };
export default function Page() { return <ToolShell title="Excel إلى PDF" description="حوّل جداول Excel إلى PDF. راجعي إعدادات الصفحات بعد التحويل." enText={{title:"Excel to PDF",description:"Convert Excel workbooks to PDF. Review page layout after conversion."}}><OfficeConvert outputFormat="pdf" /></ToolShell>; }
