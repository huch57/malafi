"use client";
import { usePreferences } from "@/components/PreferencesProvider";

const H2 = "mt-8 text-xl font-bold";
const P = "mt-3 leading-8 text-muted";

export function PrivacyContent() {
  const { language } = usePreferences();
  const en = language === "en";
  return <article className="mx-auto max-w-3xl px-4 py-14">
    <h1 className="text-3xl font-bold">{en ? "Privacy Policy" : "سياسة الخصوصية"}</h1>
    <p className="mt-3 text-sm text-muted">{en ? "Last updated: December 15, 2026" : "آخر تحديث: 15 ديسمبر 2026"}</p>
    <h2 className={H2}>{en ? "File processing" : "معالجة الملفات"}</h2>
    <p className={P}>{en ? "In the tools currently available, the files you choose are processed inside your browser using JavaScript. Merging, splitting and image conversion do not require uploading your file contents to our server. Output files stay on your device unless you choose to share them yourself." : "في الأدوات المتاحة حالياً، تتم معالجة الملفات المختارة داخل متصفحك باستخدام JavaScript. لا تتطلب وظائف الدمج والتقسيم وتحويل الصور رفع محتوى ملفاتك إلى خادمنا. تبقى النسخ الناتجة على جهازك ما لم تختر مشاركتها بنفسك."}</p>
    <h2 className={H2}>{en ? "Website and account data" : "بيانات الموقع والاتصال"}</h2>
    <p className={P}>{en ? "The website's hosting provider may receive technical data needed to serve and protect the page, according to its own policies. The site uses Supabase to manage user accounts and sign-in; basic account data such as your email, name and the link to your custom profile photo may be stored in the account data and related storage. The image storage is not used to save the PDF files you process with the tools." : "قد يستقبل مزود استضافة الموقع بيانات تقنية لازمة لتقديم الصفحة وحمايتها، وفق سياساته. يستخدم الموقع Supabase لإدارة حسابات المستخدمين وتسجيل الدخول؛ وقد تُحفظ بيانات الحساب الأساسية مثل البريد الإلكتروني والاسم، ورابط الصورة الشخصية المخصصة، ضمن بيانات الحساب والتخزين المرتبط به. لا تُستخدم مساحة تخزين الصور لحفظ ملفات PDF التي تعالجها الأدوات."}</p>
    <h2 className={H2}>{en ? "Local storage" : "التخزين المحلي"}</h2>
    <p className={P}>{en ? "The file tools do not save file contents in the site's database. Your browser may use temporary memory while working; closing or refreshing the page may lose files and results you have not downloaded. Your language and theme choices are kept in your browser's local storage." : "لا تحفظ أدوات معالجة الملفات محتوى الملفات في قاعدة بيانات الموقع. وقد يستخدم المتصفح ذاكرة مؤقتة أثناء العمل؛ إغلاق الصفحة أو تحديثها قد يؤدي إلى فقدان الملفات والنتائج غير المحمّلة. ويحفظ المتصفح اختيارك للغة والمظهر في التخزين المحلي."}</p>
    <h2 className={H2}>{en ? "Changes and contact" : "التغييرات والتواصل"}</h2>
    <p className={P}>{en ? "We may update this policy when new features are added. It should be reviewed whenever the way data is collected or processed changes." : "قد نحدّث هذه السياسة عند إضافة ميزات جديدة. يجب مراجعتها كلما تغيرت طريقة جمع البيانات أو معالجتها."}</p>
  </article>;
}

export function TermsContent() {
  const { language } = usePreferences();
  const en = language === "en";
  return <article className="mx-auto max-w-3xl px-4 py-14">
    <h1 className="text-3xl font-bold">{en ? "Terms and Conditions" : "الشروط والأحكام"}</h1>
    <p className="mt-5 leading-8 text-muted">{en ? "By using Malafi, you agree to use the tools responsibly and in accordance with applicable laws. The service is provided as is, and some tools may change, stop, or not support certain files." : "باستخدامك ملفّي، فإنك توافق على استخدام الأدوات بمسؤولية ووفق الأنظمة المعمول بها. الخدمة مقدمة كما هي، وقد تتغير أو تتوقف بعض الأدوات أو لا تدعم بعض الملفات."}</p>
    <h2 className={H2}>{en ? "File responsibility" : "مسؤولية الملفات"}</h2>
    <p className={P}>{en ? "Make sure you have the right to use the files you process. Keep a copy of important original files, and check the results before relying on or sharing them." : "تأكد من امتلاكك الحق في استخدام الملفات التي تعالجها. احتفظ بنسخة أصلية من الملفات المهمة، وافحص النتائج قبل الاعتماد عليها أو مشاركتها."}</p>
    <h2 className={H2}>{en ? "Usage limits" : "حدود الاستخدام"}</h2>
    <p className={P}>{en ? "Do not use the site to violate others' rights or to process illegal content. Tools may impose limits on file size or page count for browser performance reasons." : "لا تستخدم الموقع لانتهاك حقوق الآخرين أو لمعالجة محتوى غير قانوني. قد تفرض الأدوات حدوداً لحجم الملفات أو عدد الصفحات لأسباب تتعلق بأداء المتصفح."}</p>
    <h2 className={H2}>{en ? "Service availability" : "توفر الخدمة"}</h2>
    <p className={P}>{en ? "We do not guarantee that the service is error-free or uninterrupted. You are responsible for verifying the output files before using them." : "لا نضمن خلو الخدمة من الأخطاء أو توفرها دون انقطاع. تقع على المستخدم مسؤولية التحقق من سلامة الملفات الناتجة قبل استخدامها."}</p>
  </article>;
}
