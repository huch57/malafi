import SplitPdf from '@/components/SplitPdf';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: 'تقسيم PDF واستخراج الصفحات | ملفّي', description: 'استخرج صفحات أو نطاقات محددة من ملف PDF داخل متصفحك دون رفع الملف إلى خادم.' };
export default function Page() { return <ToolShell title="تقسيم ملفات PDF" description="اختر الصفحات التي تريد استخراجها واحفظها في ملف PDF مستقل. تتم المعالجة داخل متصفحك." steps={['اختر ملف PDF من جهازك.','اكتب أرقام الصفحات أو النطاقات مفصولة بفاصلة، مثل 1-3,5.','اضغط استخراج الصفحات لتحميل الملف الجديد.']} faqs={[{q:'هل أحتاج إلى تثبيت برنامج؟',a:'لا، تعمل الأداة داخل المتصفح.'},{q:'هل أستطيع استخراج صفحات متفرقة؟',a:'نعم، اكتب مثلاً 1,3,5-7.'}]}><SplitPdf/></ToolShell>; }
