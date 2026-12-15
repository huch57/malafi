"use client";

import { usePreferences } from "@/components/PreferencesProvider";

export default function AboutPage() {
  const { language } = usePreferences();
  const en = language === "en";
  return <article className="mx-auto max-w-3xl px-4 py-14">
    <h1 className="text-3xl font-bold">{en ? "About Malafi" : "عن ملفّي"}</h1>
    <p className="mt-5 leading-8 text-muted">{en ? "Malafi is a simple toolkit that helps you complete common tasks with PDF files and images directly in your browser, without installing a separate program." : "ملفّي منصة أدوات بسيطة تساعدك على إنجاز مهام شائعة على ملفات PDF والصور من متصفحك، دون الحاجة إلى تثبيت برنامج منفصل."}</p>
    <h2 className="mt-8 text-xl font-bold">{en ? "How do the tools work?" : "كيف تعمل الأدوات؟"}</h2>
    <p className="mt-3 leading-8 text-muted">{en ? "The tools in this version use JavaScript libraries in your browser. Your selected file is read and processed on your device, so its contents do not need to be uploaded to a server for processing. Loading the website itself may require an internet connection." : "الأدوات التي تتعامل مع الملفات في هذه النسخة تستخدم مكتبات JavaScript داخل المتصفح. لذلك تتم قراءة الملف ومعالجته على جهازك، ولا نحتاج إلى رفع محتوى الملف إلى خادم لمعالجته. قد يتطلب تحميل الموقع نفسه اتصالاً بالإنترنت."}</p>
    <h2 className="mt-8 text-xl font-bold">{en ? "Our goal" : "هدفنا"}</h2>
    <p className="mt-3 leading-8 text-muted">{en ? "Our goal is to provide a clear, practical interface and useful tools, while explaining each tool's limits and how it handles your files." : "تقديم واجهة عربية واضحة وأدوات عملية، مع توضيح حدود كل أداة وطريقة تعاملها مع الملفات."}</p>
  </article>;
}
