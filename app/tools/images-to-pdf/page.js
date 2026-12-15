import ImagesToPdf from '@/components/ImagesToPdf';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: 'تحويل الصور إلى PDF مجاناً | ملفّي', description: 'حوّل صور JPG وPNG إلى مستند PDF واحد مباشرة في متصفحك.' };
export default function Page() { return <ToolShell title="تحويل الصور إلى PDF" description="اجمع صور JPG وPNG في مستند PDF واحد، مع الحفاظ على ترتيب إضافتها." steps={['اختر صور JPG أو PNG.','راجع قائمة الصور واحذف ما لا تحتاجه.','اضغط تحويل وتحميل.']} faqs={[{q:'ما صيغ الصور المدعومة؟',a:'صور JPG وPNG.'},{q:'هل تُرفع الصور إلى الإنترنت؟',a:'لا، التحويل يتم داخل المتصفح ولا يرسل الصور إلى خادم المعالجة.'}]}><ImagesToPdf/></ToolShell>; }
