"use client";
import { usePreferences } from "./PreferencesProvider";
const copy = {
  "دمج ملفات PDF": ["Merge PDF", "Combine multiple PDF documents into one file."],
  "تقسيم ملفات PDF": ["Split PDF", "Extract selected pages or page ranges into a new PDF."],
  "تحويل الصور إلى PDF": ["Images to PDF", "Combine JPG and PNG images into one PDF document."],
  "تحويل PDF إلى صور": ["PDF to Images", "Convert each page of a PDF document into a PNG image."],
  "تحويل الأرقام إلى كلمات": ["Number to Words", "Convert numbers into Arabic words with grammatical options."],
};
export default function ToolShell({ title, description, children, steps = [], faqs = [], enText }) {
  const { language } = usePreferences(); const en = language === "en"; const translated = enText ? [enText.title, enText.description] : copy[title];
  const englishSteps = {
    "دمج ملفات PDF": ["Choose two or more PDF files.", "Reorder or remove files if needed.", "Merge and download the resulting PDF."],
    "تقسيم ملفات PDF": ["Choose a PDF file.", "Enter page numbers or ranges, for example 1-3,5.", "Extract and download the selected pages."],
    "تحويل الصور إلى PDF": ["Choose JPG or PNG images.", "Review the image order.", "Convert and download the PDF."],
    "تحويل PDF إلى صور": ["Choose a PDF file.", "Convert its pages to PNG images.", "Save the images to your device."],
    "تحويل الأرقام إلى كلمات": ["Enter an integer or decimal number.", "Choose the required grammatical options.", "Copy the generated Arabic wording."],
  };
  const englishFaqs = {
    "دمج ملفات PDF": [{q:"Are my files uploaded?",a:"No. This tool reads and processes the selected files in your browser."},{q:"Can I merge password-protected or damaged PDFs?",a:"Encrypted or damaged files may not be readable by the browser library."}],
    "تقسيم ملفات PDF": [{q:"Can I extract separate pages?",a:"Yes. Enter page numbers or ranges such as 1,3,5-7."}],
    "تحويل الصور إلى PDF": [{q:"Which image formats are supported?",a:"JPG and PNG images are supported."}],
    "تحويل PDF إلى صور": [{q:"What is the output format?",a:"Each page is exported as a PNG image."}],
    "تحويل الأرقام إلى كلمات": [{q:"Are Arabic-Indic digits supported?",a:"Yes, Arabic and Persian digit forms are normalized."},{q:"Is the output suitable for every legal document?",a:"No. Number wording depends on the counted noun and grammatical context."}],
  };
  return <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14"><header className="mb-8"><h1 className="text-2xl font-bold sm:text-3xl">{en ? translated?.[0] || title : title}</h1><p className="mt-2 leading-7 text-muted">{en ? translated?.[1] || description : description}</p></header>{children}
    {(steps.length > 0) && <section className="mt-12"><h2 className="mb-3 text-xl font-bold">{en ? "How to use" : "طريقة الاستخدام"}</h2><ol className="list-decimal space-y-2 ps-5 leading-7 text-muted">{(en ? enText?.steps || englishSteps[title] || steps : steps).map((step) => <li key={step}>{step}</li>)}</ol></section>}
    {faqs.length > 0 && <section className="mt-10"><h2 className="mb-4 text-xl font-bold">{en ? "Frequently asked questions" : "الأسئلة الشائعة"}</h2><div className="space-y-3">{(en ? enText?.faqs || englishFaqs[title] || faqs.map(({q,a})=>({q,a})) : faqs).map(({q,a})=><details key={q} className="rounded-xl border border-line bg-panel p-4"><summary className="cursor-pointer font-medium">{q}</summary><p className="mt-2 text-sm leading-7 text-muted">{a}</p></details>)}</div></section>}
  </div>;
}
