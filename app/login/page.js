"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import { usePreferences } from "@/components/PreferencesProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { LockKeyhole, Mail, Chrome, Loader2, LogOut, Camera, Save, KeyRound, ArrowLeft, Facebook, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const { language } = usePreferences();
  const router = useRouter();
  const en = language === "en";
  const supabase = getSupabaseBrowserClient();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((n) => Math.max(0, n - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getUser().then(({ data, error: e }) => {
      if (!alive || e) return;
      setUser(data.user ?? null);
      setEmail(data.user?.email ?? "");
      setName(data.user?.user_metadata?.full_name || data.user?.user_metadata?.name || "");
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user ?? null;
      setUser(current);
      if (current?.email) setEmail(current.email);
      setName(current?.user_metadata?.full_name || current?.user_metadata?.name || "");
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [supabase]);

  const clearNotices = () => { setError(""); setMessage(""); };
  const startBusy = () => { setBusy(true); clearNotices(); };
  const finishBusy = () => setBusy(false);
  const normalizeEmail = () => email.trim().toLowerCase();
  const getReturnPath = () => {
    if (typeof window === "undefined") return "/";
    const requested = new URLSearchParams(window.location.search).get("next");
    const safe = requested && requested.startsWith("/") && !requested.startsWith("//") && !requested.startsWith("/\\") && !/[\u0000-\u001f\\]/.test(requested);
    return safe ? requested : "/";
  };
  const hasReturnPath = () => typeof window !== "undefined" && getReturnPath() !== "/";

  // A signed-in, confirmed user who was sent here from a tool goes straight back to it.
  useEffect(() => {
    if (user?.email_confirmed_at && mode === "signin" && !otpVerified && hasReturnPath()) router.replace(getReturnPath());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, mode, otpVerified]);

  // Turns raw Supabase errors into clear messages in the selected language.
  const authMsg = (e, fallback) => {
    const text = `${e?.code || ""} ${e?.message || ""}`.toLowerCase();
    if (text.includes("invalid_credentials") || text.includes("invalid login credentials")) return en ? "Wrong email or password. If you have just created the account, make sure you verified your email." : "البريد الإلكتروني أو كلمة المرور غير صحيحة. إذا أنشأت الحساب للتو فتأكد أنك أكملت تأكيد البريد.";
    if (text.includes("rate_limit") || text.includes("for security purposes") || text.includes("too many")) return en ? "Please wait a minute before trying again." : "انتظر دقيقة تقريبًا ثم حاول من جديد.";
    if (text.includes("otp_expired") || text.includes("expired or is invalid") || text.includes("token has expired")) return en ? "The code is invalid or expired. Request a new code and use the latest one only." : "الرمز غير صحيح أو انتهت صلاحيته. اطلب رمزًا جديدًا واستخدم آخر رمز وصلك فقط.";
    if (text.includes("weak_password") || text.includes("password should")) return en ? "The password is too weak. Use at least 8 characters with letters and numbers." : "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل مع أحرف وأرقام.";
    return e?.message || fallback;
  };

  const resendSignupCode = async () => {
    if (!supabase) return;
    startBusy();
    try {
      const { error: e } = await supabase.auth.resend({ type: "signup", email: normalizeEmail() });
      if (e) throw e;
      setOtpSent(true); setOtp(""); setResendIn(60);
      setMessage(en ? "A new verification code was sent to your email." : "أرسلنا رمز تحقق جديدًا إلى بريدك.");
    } catch (e) { setError(authMsg(e, en ? "Could not send the code." : "تعذر إرسال الرمز.")); }
    finally { finishBusy(); }
  };

  const sendSignupCode = async () => {
    if (!supabase) return setError(en ? "Supabase is not configured." : "إعدادات Supabase غير مكتملة.");
    if (password.length < 8) return setError(en ? "Password must be at least 8 characters." : "كلمة المرور يجب ألا تقل عن 8 أحرف.");
    startBusy();
    try {
      const { data, error: e } = await supabase.auth.signUp({
        email: normalizeEmail(), password,
        options: { data: { full_name: name.trim() }, emailRedirectTo: `${window.location.origin}/login` }
      });
      if (e) throw e;
      // Supabase may intentionally return an obfuscated response for an existing email.
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error(en ? "This email is already registered. Please sign in." : "هذا البريد مسجل من قبل. سجّل الدخول بدل إنشاء حساب جديد.");
      }
      setOtpSent(true);
      setOtp("");
      setResendIn(60);
      setMessage(en ? "A verification code was sent. Verify your email to finish creating the account." : "أرسلنا رمز تحقق إلى بريدك. أدخله لإكمال إنشاء الحساب.");
    } catch (e) { setError(authMsg(e, en ? "Could not create account." : "تعذر إنشاء الحساب.")); }
    finally { finishBusy(); }
  };

  const verifySignupCode = async () => {
    if (!/^\d{6,10}$/.test(otp.trim())) return setError(en ? "Enter the verification code from your email." : "أدخل رمز التحقق الذي وصلك على بريدك.");
    startBusy();
    try {
      const { error: e } = await supabase.auth.verifyOtp({ email: normalizeEmail(), token: otp.trim(), type: "signup" });
      if (e) throw e;
      await supabase.auth.signOut();
      setUser(null); setMode("signin"); setOtpSent(false); setOtp(""); setPassword(""); setConfirmPassword("");
      setMessage(en ? "Email verified. Your account is ready; please sign in." : "تم تأكيد بريدك وإنشاء الحساب. سجّل الدخول الآن.");
    } catch (e) { setError(authMsg(e, en ? "The code is invalid or expired." : "الرمز غير صحيح أو انتهت صلاحيته.")); }
    finally { finishBusy(); }
  };

  const sendRecoveryCode = async () => {
    if (!supabase) return setError(en ? "Supabase is not configured." : "إعدادات Supabase غير مكتملة.");
    if (!normalizeEmail()) return setError(en ? "Enter your email." : "أدخل بريدك الإلكتروني.");
    startBusy();
    try {
      const { error: e } = await supabase.auth.resetPasswordForEmail(normalizeEmail(), { redirectTo: `${window.location.origin}/login` });
      if (e) throw e;
      setOtpSent(true); setOtp(""); setResendIn(60);
      setMessage(en ? "If an account exists for this email, a verification code has been sent." : "إذا كان لهذا البريد حساب، فسيصلك رمز التحقق.");
    } catch (e) { setError(authMsg(e, en ? "Could not send the code." : "تعذر إرسال الرمز.")); }
    finally { finishBusy(); }
  };

  const verifyRecoveryCode = async () => {
    if (!/^\d{6,10}$/.test(otp.trim())) return setError(en ? "Enter the verification code from your email." : "أدخل رمز التحقق الذي وصلك على بريدك.");
    startBusy();
    try {
      const { data, error: e } = await supabase.auth.verifyOtp({ email: normalizeEmail(), token: otp.trim(), type: "recovery" });
      if (e) throw e;
      if (!data.session || !data.user) throw new Error(en ? "The code could not be verified." : "تعذر التحقق من الرمز.");
      setUser(data.user); setOtpVerified(true); setOtpSent(false); setOtp("");
      setMessage(en ? "Email verified. Enter your new password." : "تم التحقق من البريد. أدخل كلمة المرور الجديدة.");
    } catch (e) { setError(authMsg(e, en ? "The code is invalid or expired." : "الرمز غير صحيح أو انتهت صلاحيته.")); }
    finally { finishBusy(); }
  };

  const saveNewPassword = async () => {
    if (password.length < 8) return setError(en ? "Password must be at least 8 characters." : "كلمة المرور يجب ألا تقل عن 8 أحرف.");
    if (password !== confirmPassword) return setError(en ? "Passwords do not match." : "كلمتا المرور غير متطابقتين.");
    startBusy();
    try {
      const { error: e } = await supabase.auth.updateUser({ password });
      if (e) throw e;
      await supabase.auth.signOut();
      setUser(null); setMode("signin"); setOtpVerified(false); setPassword(""); setConfirmPassword(""); setOtp("");
      setMessage(en ? "Password changed. Please sign in with your new password." : "تم تغيير كلمة المرور. سجّل الدخول بكلمتك الجديدة.");
    } catch (e) { setError(authMsg(e, en ? "Could not update password." : "تعذر تغيير كلمة المرور.")); }
    finally { finishBusy(); }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!supabase) return setError(en ? "Add Supabase URL and anon key to .env.local." : "أضف رابط Supabase ومفتاح anon إلى ملف .env.local.");
    if (mode === "signup") return otpSent ? verifySignupCode() : sendSignupCode();
    if (mode === "reset") return otpVerified ? saveNewPassword() : otpSent ? verifyRecoveryCode() : sendRecoveryCode();
    if (mode === "update") return otpVerified ? saveNewPassword() : otpSent ? verifyRecoveryCode() : sendRecoveryCode();
    startBusy();
    try {
      const { data, error: e } = await supabase.auth.signInWithPassword({ email: normalizeEmail(), password });
      if (e) throw e;
      if (!data.user || !data.session) throw new Error(en ? "Sign in failed." : "تعذر تسجيل الدخول.");
      setUser(data.user); router.replace(getReturnPath());
    } catch (e) {
      if (e?.code === "email_not_confirmed" || /email not confirmed/i.test(e?.message || "")) {
        // The account exists but the email was never verified: send a fresh code and open the verification step.
        try {
          const { error: resendError } = await supabase.auth.resend({ type: "signup", email: normalizeEmail() });
          if (resendError) throw resendError;
          setMode("signup"); setOtpSent(true); setOtp(""); setResendIn(60);
          setMessage(en ? "Your email is not verified yet. We sent a new code to your inbox; enter it to finish." : "لم يتم تأكيد بريدك بعد. أرسلنا رمزًا جديدًا إلى بريدك، أدخله لإكمال التفعيل.");
        } catch (re) { setError(authMsg(re, en ? "Your email is not verified yet." : "لم يتم تأكيد بريدك بعد.")); }
      } else setError(authMsg(e, en ? "Could not sign in." : "تعذر تسجيل الدخول."));
    }
    finally { finishBusy(); }
  };

  const oauth = async (provider) => {
    if (!supabase) return setError(en ? "Configure Supabase first." : "يجب إعداد Supabase أولاً.");
    startBusy();
    const returnPath = getReturnPath();
    const { error: e } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: `${window.location.origin}${returnPath}` } });
    if (e) { setError(e.message); finishBusy(); }
  };

  const saveName = async () => {
    if (!name.trim()) return setError(en ? "Enter your name first." : "اكتب الاسم أولاً.");
    startBusy();
    try {
      const { data, error: e } = await supabase.auth.updateUser({ data: { full_name: name.trim(), name: name.trim() } });
      if (e) throw e;
      setUser(data.user); setMessage(en ? "Name updated." : "تم تحديث الاسم.");
    } catch (e) { setError(e.message); }
    finally { finishBusy(); }
  };

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !supabase || !user) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) { setError(en ? "Choose a JPG, PNG, WEBP or GIF image." : "اختر صورة بصيغة JPG أو PNG أو WEBP أو GIF."); event.target.value = ""; return; }
    if (file.size > 3 * 1024 * 1024) { setError(en ? "Image must be 3 MB or smaller." : "حجم الصورة يجب ألا يتجاوز 3 ميجابايت."); event.target.value = ""; return; }
    setUploading(true); clearNotices();
    try {
      const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, { upsert: false, contentType: file.type, cacheControl: "3600" });
      if (uploadError) throw uploadError;
      const { data: publicData } = supabase.storage.from("avatars").getPublicUrl(path);
      const { data: updated, error: updateError } = await supabase.auth.updateUser({ data: { custom_avatar_url: publicData.publicUrl } });
      if (updateError) throw updateError;
      setUser(updated.user); setMessage(en ? "Profile photo updated." : "تم تحديث الصورة الشخصية.");
    } catch (e) {
      setError(en ? `Photo upload failed. Check the avatars bucket and its storage policies. ${e.message}` : `فشل رفع الصورة. تحقق من وجود bucket باسم avatars وصلاحيات Storage. ${e.message}`);
    } finally { setUploading(false); event.target.value = ""; }
  };

  const signOut = async () => { await supabase.auth.signOut(); setUser(null); setMode("signin"); setMessage(en ? "Signed out." : "تم تسجيل الخروج."); };
  const inputClass = "w-full rounded-xl border border-line bg-ink px-4 py-3 text-start outline-none focus:border-cyan";
  const actionClass = "flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-60";
  const secondaryClass = "flex w-full items-center justify-center gap-2 rounded-xl border border-line px-4 py-3 text-sm hover:border-cyan disabled:opacity-60";
  const isPasswordForm = (mode === "reset" || mode === "update") && otpVerified;

  return <section className="mx-auto max-w-xl px-4 py-10 sm:py-14"><div className="rounded-2xl border border-line bg-panel p-5 shadow-xl sm:p-8">
    <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-cyan text-white"><LockKeyhole size={25}/></div>
    <h1 className="text-center text-2xl font-bold">{user && mode !== "update" && mode !== "reset" ? (en ? "My account" : "حسابي") : mode === "signup" ? (en ? "Create an account" : "إنشاء حساب جديد") : mode === "reset" || mode === "update" ? (isPasswordForm ? (en ? "Choose a new password" : "اختر كلمة مرور جديدة") : (en ? "Verify your email" : "التحقق من البريد الإلكتروني")) : (en ? "Sign in to Malafi" : "تسجيل الدخول إلى ملفّي")}</h1>
    <p className="mt-2 text-center text-sm text-muted">{user ? (en ? "Manage your personal information and account security." : "إدارة معلوماتك الشخصية وأمان حسابك.") : (en ? "Sign in to manage your account." : "سجّل الدخول لإدارة حسابك.")}</p>

    {user && mode !== "update" && mode !== "reset" ? <div className="mt-7 space-y-6">
      <div className="flex flex-col items-center gap-3"><div className="relative grid h-24 w-24 place-items-center overflow-hidden rounded-full border-2 border-line bg-ink text-muted"><Avatar user={user} alt={en ? "Profile photo" : "الصورة الشخصية"} className="h-full w-full object-cover" iconSize={38} />{uploading && <div className="absolute inset-0 grid place-items-center bg-black/60"><Loader2 className="animate-spin text-white"/></div>}</div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-cyan"><Camera size={16}/>{en ? "Change profile photo" : "تغيير الصورة الشخصية"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={uploadAvatar} disabled={uploading}/></label><p className="text-xs text-muted">{en ? "JPG, PNG, WEBP or GIF · up to 3 MB" : "JPG أو PNG أو WEBP أو GIF · حتى 3 ميجابايت"}</p></div>
      <div className="space-y-3 rounded-xl border border-line p-4"><h2 className="font-semibold">{en ? "Personal information" : "المعلومات الشخصية"}</h2><label className="block text-sm text-muted" htmlFor="display-name">{en ? "Display name" : "الاسم"}</label><input id="display-name" value={name} onChange={e=>setName(e.target.value)} maxLength={60} className={inputClass}/><button onClick={saveName} disabled={busy} className={actionClass}><Save size={17}/>{en ? "Save name" : "حفظ الاسم"}</button><div className="pt-2"><label className="mb-2 block text-sm text-muted">{en ? "Email address" : "البريد الإلكتروني"}</label><div className="rounded-xl border border-line bg-ink/60 px-4 py-3 text-sm" dir="ltr">{user.email}</div></div></div>
      <div className="space-y-3 rounded-xl border border-line p-4"><h2 className="flex items-center gap-2 font-semibold"><ShieldCheck size={18}/>{en ? "Account security" : "أمان الحساب"}</h2><button onClick={()=>{setMode("update");setOtpSent(false);setOtpVerified(false);setOtp("");setPassword("");setConfirmPassword("");clearNotices();}} className={secondaryClass}><KeyRound size={17}/>{en ? "Change password" : "تغيير كلمة المرور"}</button><button onClick={signOut} disabled={busy} className={`${secondaryClass} text-red-400 hover:border-red-400`}><LogOut size={17}/>{en ? "Sign out" : "تسجيل الخروج"}</button></div>
    </div> : <form className="mt-7 space-y-4" onSubmit={submit}>
      {mode === "signup" && !otpSent && <div><label className="mb-2 block text-sm font-medium" htmlFor="name">{en ? "Name" : "الاسم"}</label><input id="name" value={name} onChange={e=>setName(e.target.value)} required maxLength={60} className={inputClass}/></div>}
      {(mode === "signin" || mode === "signup" || mode === "reset") && !(mode === "reset" && otpSent) && !(mode === "reset" && otpVerified) && <div><label className="mb-2 block text-sm font-medium" htmlFor="email">{en ? "Email address" : "البريد الإلكتروني"}</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" className={inputClass}/></div>}
      {mode === "signup" && !otpSent && <div><label className="mb-2 block text-sm font-medium" htmlFor="password">{en ? "Password" : "كلمة المرور"}</label><input id="password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} className={inputClass}/></div>}
      {(mode === "signup" && otpSent || (mode === "reset" || mode === "update") && otpSent && !otpVerified) && <div><label className="mb-2 block text-sm font-medium" htmlFor="otp">{en ? "Email verification code" : "رمز التحقق المرسل إلى بريدك"}</label><input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g, "").slice(0,10))} placeholder="12345678" className={inputClass}/><div className="mt-2 flex items-center justify-between text-xs text-muted"><span>{en ? "Check your inbox and spam folder." : "تحقق من الوارد والرسائل غير المرغوب فيها."}</span><button type="button" disabled={resendIn > 0 || busy} onClick={()=>mode === "signup" ? resendSignupCode() : sendRecoveryCode()} className="text-cyan disabled:opacity-50">{resendIn > 0 ? `${en ? "Resend in" : "إعادة الإرسال بعد"} ${resendIn}s` : (en ? "Resend code" : "إعادة إرسال الرمز")}</button></div></div>}
      {isPasswordForm && <><div><label className="mb-2 block text-sm font-medium" htmlFor="new-password">{en ? "New password" : "كلمة المرور الجديدة"}</label><input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} className={inputClass}/></div><div><label className="mb-2 block text-sm font-medium" htmlFor="confirm-password">{en ? "Confirm new password" : "تأكيد كلمة المرور الجديدة"}</label><input id="confirm-password" type="password" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className={inputClass}/></div></>}
      {mode === "signin" && <div><label className="mb-2 block text-sm font-medium" htmlFor="password">{en ? "Password" : "كلمة المرور"}</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className={inputClass}/></div>}
      <button disabled={busy} className={actionClass}>{busy ? <Loader2 className="animate-spin" size={17}/> : <Mail size={17}/>} {mode === "signup" ? (otpSent ? (en ? "Verify email" : "تأكيد البريد") : (en ? "Create account" : "إنشاء الحساب")) : mode === "reset" || mode === "update" ? (isPasswordForm ? (en ? "Save new password" : "حفظ كلمة المرور الجديدة") : otpSent ? (en ? "Verify code" : "التحقق من الرمز") : (en ? "Send verification code" : "إرسال رمز التحقق")) : (en ? "Sign in" : "تسجيل الدخول")}</button>
    </form>}

    {!user && mode !== "reset" && mode !== "update" && mode !== "signup" && <><div className="my-5 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line"/>{en ? "OR CONTINUE WITH" : "أو المتابعة باستخدام"}<span className="h-px flex-1 bg-line"/></div><button onClick={()=>oauth("google")} disabled={busy} className={`${secondaryClass} mb-3`}><Chrome size={18}/>Google</button><button onClick={()=>oauth("facebook")} disabled={busy} className={secondaryClass}><Facebook size={18}/>Facebook</button></>}
    {!user && mode === "signup" && <button type="button" onClick={()=>{setMode("signin");setOtpSent(false);setOtp("");clearNotices();}} className="mt-4 flex w-full items-center justify-center gap-2 text-sm text-cyan"><ArrowLeft size={15}/>{en ? "Back to sign in" : "العودة لتسجيل الدخول"}</button>}
    {!user && (mode === "reset" || mode === "update") && !otpVerified && <button type="button" onClick={()=>{setMode(user ? "account" : "signin");setOtpSent(false);setOtp("");clearNotices();}} className="mt-4 flex w-full items-center justify-center gap-2 text-sm text-cyan"><ArrowLeft size={15}/>{en ? "Back" : "رجوع"}</button>}
    {user && mode === "update" && <button type="button" onClick={()=>{setMode("signin");setOtpSent(false);setOtpVerified(false);setOtp("");setPassword("");setConfirmPassword("");clearNotices();}} className="mt-4 flex w-full items-center justify-center gap-2 text-sm text-cyan"><ArrowLeft size={15}/>{en ? "Cancel" : "إلغاء والعودة للحساب"}</button>}
    {!user && mode === "signin" && <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm"><button type="button" onClick={()=>{setMode("signup");setOtpSent(false);setPassword("");clearNotices();}} className="text-cyan">{en ? "Create an account" : "إنشاء حساب جديد"}</button><button type="button" onClick={()=>{setMode("reset");setOtpSent(false);setOtpVerified(false);setPassword("");setConfirmPassword("");clearNotices();}} className="text-muted underline">{en ? "Forgot password?" : "نسيت كلمة المرور؟"}</button></div>}
    {message && <p role="status" className="mt-4 rounded-lg border border-mint/40 bg-mint/10 p-3 text-sm">{message}</p>}{error && <p role="alert" className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}
    {!supabase && <p className="mt-5 rounded-lg border border-line p-3 text-xs leading-6 text-muted">{en ? "Add Supabase URL and anon key to .env.local." : "لتفعيل الحسابات أضف رابط Supabase ومفتاح anon في ملف .env.local."}</p>}
  </div></section>;
}
