"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Globe2, Menu, Moon, Sun, X } from "lucide-react";
import Logo from "./Logo";
import Avatar from "./Avatar";
import { usePreferences } from "./PreferencesProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function Navbar() {
  const { language, theme, toggleLanguage, toggleTheme } = usePreferences();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const en = language === "en";
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);
  const links = [
    { href: "/", label: en ? "Home" : "الرئيسية" },
    { href: "/#tools", label: en ? "All tools" : "كل الأدوات" },
    { href: "/about", label: en ? "About" : "عن ملفّي" },
    { href: "/contact", label: en ? "Contact" : "تواصل معنا" },
  ];
  const accountLabel = user ? (en ? "My account" : "حسابي") : (en ? "Sign in" : "تسجيل الدخول");
  return <header className="sticky top-0 z-30 border-b border-line bg-ink/95 backdrop-blur">
    <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3" aria-label={en ? "Main navigation" : "التنقل الرئيسي"}>
      <Logo />
      <ul className="hidden items-center gap-5 text-sm text-muted lg:flex">{links.map((l) => <li key={l.href}><Link href={l.href} className="rounded hover:text-white focus-visible:outline-cyan">{l.label}</Link></li>)}</ul>
      <div className="flex items-center gap-2">
        <button type="button" onClick={toggleLanguage} className="rounded-lg border border-line px-3 py-2 text-sm hover:border-cyan" aria-label={en ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}><Globe2 size={16} className="inline" /> {en ? "عربي" : "EN"}</button>
        <button type="button" onClick={toggleTheme} className="rounded-lg border border-line p-2 hover:border-cyan" aria-label={en ? "Toggle color theme" : "تبديل المظهر"}>{theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}</button>
        <Link href="/login" className="hidden items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-blue-500 sm:inline-flex"><Avatar user={user} className="h-5 w-5 rounded-full object-cover" /> {accountLabel}</Link>
        <button type="button" onClick={() => setOpen((v) => !v)} className="rounded-lg border border-line p-2 lg:hidden" aria-label={open ? (en ? "Close menu" : "إغلاق القائمة") : (en ? "Open menu" : "فتح القائمة")}>{open ? <X size={18}/> : <Menu size={18}/>}</button>
      </div>
    </nav>
    {open && <div className="border-t border-line px-4 py-3 lg:hidden"><ul className="mx-auto flex max-w-6xl flex-col gap-3">{links.map((l) => <li key={l.href}><Link onClick={() => setOpen(false)} href={l.href} className="block rounded-lg px-2 py-2 hover:bg-panel">{l.label}</Link></li>)}<li><Link onClick={() => setOpen(false)} href="/login" className="flex items-center justify-center gap-2 rounded-lg bg-brand px-3 py-2 text-center text-white">{accountLabel}</Link></li></ul></div>}
  </header>;
}
