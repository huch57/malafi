import C from '@/components/ImageTool';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: "تحويل صيغة الصور | ملفّي", description: "حوّل بين JPG وPNG وWebP." };
export default function Page() { return <ToolShell title="تحويل صيغة الصور" description="حوّل بين JPG وPNG وWebP." steps={["اختر صورة.", "اختر الصيغة.", "حمّل الناتج."]} faqs={[{"q": "ماذا عن الشفافية؟", "a": "عند التحويل إلى JPG تصبح الخلفية الشفافة بيضاء."}]} enText={{"title": "Convert image format", "description": "Convert between JPG, PNG and WebP.", "steps": ["Choose an image.", "Pick a format.", "Download the result."], "faqs": [{"q": "What about transparency?", "a": "Converting to JPG fills transparent areas with white."}]}}><C mode="convert-image"/></ToolShell>; }
