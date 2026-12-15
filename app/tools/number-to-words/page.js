import NumberToWords from '@/components/NumberToWords';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: 'تحويل الأرقام إلى كلمات عربية | ملفّي', description: 'حوّل الأرقام إلى كلمات عربية مع خيار صيغة المؤنث.' };
export default function Page() { return <ToolShell title="تحويل الأرقام إلى كلمات" description="اكتب الرقم لتحويله إلى كلمات عربية، مع خيار صيغة المؤنث." steps={['أدخل رقماً صحيحاً أو عشرياً.','اختر صيغة المؤنث عند الحاجة.','انسخ النتيجة.']} faqs={[{q:'هل تدعم الأرقام العربية الهندية؟',a:'نعم، مثل ١٢٣ و۱۲۳.'},{q:'هل الصياغة مناسبة لكل العقود والشيكات؟',a:'لا تعتمد عليها وحدها في المستندات الرسمية؛ صياغة الأعداد تتأثر بالمعدود والإعراب والسياق.'}]}><NumberToWords/></ToolShell>; }
