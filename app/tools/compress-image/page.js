import C from '@/components/ImageTool';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: "ضغط الصور | ملفّي", description: "قلّل حجم الصورة مع التحكم بالجودة." };
export default function Page() { return <ToolShell title="ضغط الصور" description="قلّل حجم الصورة مع التحكم بالجودة." steps={["اختر صورة.", "حدد الجودة.", "حمّل الصورة المضغوطة."]} faqs={[{"q": "هل تنخفض الجودة؟", "a": "نعم، كلما قلّلت الجودة صغر الحجم. يُحفظ الناتج JPG."}]} enText={{"title": "Compress image", "description": "Reduce image size with quality control.", "steps": ["Choose an image.", "Set the quality.", "Download the compressed image."], "faqs": [{"q": "Does quality drop?", "a": "Yes, lower quality means smaller size. Output is JPG."}]}}><C mode="compress-image"/></ToolShell>; }
