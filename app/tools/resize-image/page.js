import C from '@/components/ImageTool';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: "تغيير حجم الصورة | ملفّي", description: "غيّر عرض الصورة مع الحفاظ على النسبة." };
export default function Page() { return <ToolShell title="تغيير حجم الصورة" description="غيّر عرض الصورة مع الحفاظ على النسبة." steps={["اختر صورة.", "اكتب العرض الجديد.", "حمّل الصورة."]} faqs={[{"q": "هل تُشوَّه الصورة؟", "a": "لا، الارتفاع يتناسب تلقائياً."}]} enText={{"title": "Resize image", "description": "Change image width while keeping proportions.", "steps": ["Choose an image.", "Enter the new width.", "Download the image."], "faqs": [{"q": "Will it distort?", "a": "No, height scales automatically."}]}}><C mode="resize-image"/></ToolShell>; }
