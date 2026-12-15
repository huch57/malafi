import PdfToImages from '@/components/PdfToImages';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: 'تحويل PDF إلى صور PNG | ملفّي', description: 'حوّل صفحات PDF إلى صور PNG داخل متصفحك دون رفع المستند.' };
export default function Page() { return <ToolShell title="تحويل PDF إلى صور" description="حوّل صفحات مستند PDF إلى صور PNG قابلة للحفظ على جهازك." steps={['اختر ملف PDF.','اضغط تحويل الصفحات إلى صور.','سيتم تنزيل صورة PNG لكل صفحة.']} faqs={[{q:'ما صيغة الصور الناتجة؟',a:'تُحفظ الصفحات بصيغة PNG.'},{q:'هل توجد حدود؟',a:'الحد الحالي 100 صفحة لكل ملف، وقد تختلف سرعة التحويل بحسب جهازك.'}]}><PdfToImages/></ToolShell>; }
