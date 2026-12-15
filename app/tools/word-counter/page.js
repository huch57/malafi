import C from '@/components/WordCounter';
import ToolShell from '@/components/ToolShell';
export const metadata = { title: "عداد الكلمات والحروف | ملفّي", description: "احسب الكلمات والأحرف والأسطر ووقت القراءة." };
export default function Page() { return <ToolShell title="عداد الكلمات والحروف" description="احسب الكلمات والأحرف والأسطر ووقت القراءة." steps={["اكتب أو الصق نصك.", "شاهد الإحصاءات مباشرة."]} faqs={[{"q": "هل يُحفظ نصي؟", "a": "لا، كل شي يتم داخل متصفحك."}]} enText={{"title": "Word & character counter", "description": "Count words, characters, lines and reading time.", "steps": ["Type or paste your text.", "See the statistics instantly."], "faqs": [{"q": "Is my text saved?", "a": "No, everything stays in your browser."}]}}><C/></ToolShell>; }
