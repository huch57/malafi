import "./globals.css";
import { Toaster } from "sonner";
import AuthGate from "@/components/AuthGate";
import { PreferencesProvider } from "@/components/PreferencesProvider";

export const metadata = {
  title: { default: "ملفّي | Malafi — أدوات الملفات المجانية", template: "%s | ملفّي Malafi" },
  description: "أدوات مجانية لمعالجة ملفات PDF والصور والأرقام. تتم معالجة الملفات المدعومة داخل متصفحك.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "ملفّي | Malafi", description: "أدوات ملفات مجانية تعمل داخل المتصفح.", type: "website", locale: "ar_SA" },
};
export default function RootLayout({ children }) {
  return <html lang="ar" dir="rtl" suppressHydrationWarning><body className="min-h-screen bg-ink font-sans text-slate-100 antialiased"><PreferencesProvider><AuthGate>{children}</AuthGate><Toaster theme="system" position="top-center" richColors/></PreferencesProvider></body></html>;
}
