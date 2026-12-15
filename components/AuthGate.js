"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePreferences } from "@/components/PreferencesProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthGate({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { language } = usePreferences();
  const en = language === "en";
  // Public pages (home, about, contact, policies, login) remain browsable.
  // All tool pages require an authenticated, email-confirmed account.
  const requiresAuth = Boolean(pathname && (pathname === "/tools" || pathname.startsWith("/tools/")));
  // `verified` is only true after a confirmed session was checked. It is reset on public pages,
  // so a tool is never rendered, not even for one frame, before the check finishes.
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!requiresAuth) {
      setVerified(false);
      return;
    }

    const goToLogin = () => router.replace(`/login?next=${encodeURIComponent(pathname || "/")}`);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setVerified(false);
      goToLogin();
      return;
    }

    let active = true;
    const verify = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!active) return;
      const user = data?.user;
      const signedIn = !error && Boolean(user) && Boolean(user.email_confirmed_at);
      setVerified(signedIn);
      if (!signedIn) goToLogin();
    };

    verify();
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      // INITIAL_SESSION is handled by verify() above (which checks with the server).
      if (event === "INITIAL_SESSION") return;
      const signedIn = Boolean(session?.user?.email_confirmed_at);
      if (event === "SIGNED_OUT" || !signedIn) {
        setVerified(false);
        goToLogin();
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [requiresAuth, pathname, router]);

  if (requiresAuth && !verified) {
    return <div className="grid min-h-screen place-items-center bg-ink text-slate-100" dir={en ? "ltr" : "rtl"}><div className="flex items-center gap-3 text-sm text-muted" role="status"><Loader2 className="animate-spin text-cyan" size={22}/> {en ? "Checking your sign-in..." : "جارٍ التحقق من تسجيل الدخول..."}</div></div>;
  }

  return <>
    <Navbar />
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">{en ? "Skip to content" : "انتقل إلى المحتوى"}</a>
    <main id="main-content" className="min-h-[60vh]">{children}</main>
    <Footer />
  </>;
}
