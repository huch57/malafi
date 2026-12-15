import ToolShell from '@/components/ToolShell';
import { PasswordPdf } from '@/components/AdvancedPdfTools';
export const metadata = { title: "حماية PDF بكلمة مرور | ملفّي", description: "احمِ ملف PDF بتشفير AES-256 وكلمة مرور." };
export default function Page() { return <ToolShell title="حماية PDF بكلمة مرور" description="احمِ ملف PDF بتشفير AES-256 وكلمة مرور." enText={{title:"Protect PDF",description:"Protect a PDF with AES-256 encryption and a password."}}><PasswordPdf /></ToolShell>; }
