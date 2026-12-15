"use client";
import Link from "next/link";
import Logo from "./Logo";
import { usePreferences } from "./PreferencesProvider";
export default function Footer() {
  const { language } = usePreferences(); const en = language === "en";
  return <footer className="mt-20 border-t border-line"><div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
    <div className="space-y-3"><Logo/><p className="max-w-xs text-sm text-muted">{en ? "Simple tools to make file tasks easier. Supported file processing runs in your browser." : "أدوات بسيطة لحياة أسهل. تتم معالجة الملفات المدعومة داخل متصفحك."}</p><ul className="space-y-1 text-sm text-muted"><li><a href="mailto:webmalafi@gmail.com" dir="ltr" className="hover:text-white">webmalafi@gmail.com</a></li><li><a href="https://x.com/webmalafi" target="_blank" rel="noopener noreferrer" className="hover:text-white">X: @webmalafi</a></li></ul></div>
    <div><h3 className="mb-3 font-medium">{en ? "Tools" : "الأدوات"}</h3><ul className="space-y-2 text-sm text-muted">{[["/tools/merge-pdf", en ? "Merge PDF" : "دمج PDF"],["/tools/split-pdf", en ? "Split PDF" : "تقسيم PDF"],["/tools/images-to-pdf", en ? "Images to PDF" : "صور إلى PDF"],["/tools/pdf-to-images", en ? "PDF to Images" : "PDF إلى صور"],["/tools/number-to-words", en ? "Number to Words" : "أرقام إلى كلمات"]].map(([href,label]) => <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>)}</ul></div>
    <div><h3 className="mb-3 font-medium">{en ? "Website" : "الموقع"}</h3><ul className="space-y-2 text-sm text-muted">{[["/about",en?"About":"عن ملفّي"],["/contact",en?"Contact":"تواصل معنا"],["/privacy",en?"Privacy":"سياسة الخصوصية"],["/terms",en?"Terms":"الشروط والأحكام"]].map(([href,label]) => <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>)}</ul></div>
  </div><p className="border-t border-line py-4 text-center text-xs text-muted">© {new Date().getFullYear()} ملفّي | Malafi</p></footer>;
}
