import ToolShell from '@/components/ToolShell';
import { PasswordPdf } from '@/components/AdvancedPdfTools';
export const metadata = { title: "فتح PDF المحمي | ملفّي", description: "أزل كلمة مرور الفتح من ملف PDF باستخدام كلمة المرور الصحيحة." };
export default function Page() { return <ToolShell title="فتح PDF المحمي" description="أزل كلمة مرور الفتح من ملف PDF باستخدام كلمة المرور الصحيحة." enText={{title:"Unlock PDF",description:"Remove PDF open encryption using the correct password."}}><PasswordPdf decrypt /></ToolShell>; }
