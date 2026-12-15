import MergePdf from "@/components/MergePdf";
import ToolShell from "@/components/ToolShell";

export const metadata = {
  title: "دمج ملفات PDF مجاناً | ملفّي",
  description: "ادمج عدة ملفات PDF في ملف واحد بالترتيب اللي تبيه. بدون تسجيل، والمعالجة تتم على جهازك.",
};

export default function Page() {
  return (
    <ToolShell
      title="دمج ملفات PDF"
      description="ارفع ملفاتك، رتّبها، وحمّل ملفاً واحداً. تتم المعالجة داخل متصفحك."
      steps={[
        "اسحب الملفات أو اخترها من جهازك.",
        "رتّبها بأزرار الأسهم، واحذف الملفات التي لا تحتاجها.",
        "اضغط دمج الملفات ثم حمّل النتيجة.",
      ]}
      faqs={[
        { q: "هل تُرفع ملفاتي إلى خادم؟", a: "لا، الدمج يتم داخل متصفحك ولا تُرسل الملفات إلى خادم المعالجة." },
        { q: "لماذا لم تتم إضافة ملف؟", a: "قد يكون الملف محمياً بكلمة مرور أو تالفاً أو يتجاوز حد الحجم المسموح." },
      ]}
      enText={{
        title: "Merge PDF",
        description: "Add your PDFs, arrange them, and download one combined file. Processing happens in your browser.",
        steps: ["Drop your PDF files or choose them from your device.", "Reorder the files or remove any you do not need.", "Select Merge and download the result."],
        faqs: [
          { q: "Are my files uploaded?", a: "No. The merge runs in your browser; files are not sent to a processing server." },
          { q: "Why was a file rejected?", a: "It may be password-protected, damaged, or larger than the allowed size." },
        ],
      }}
    >
      <MergePdf />
    </ToolShell>
  );
}
