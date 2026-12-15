# إعداد تسجيل الدخول وحسابات المستخدمين في ملفّي

## 1) إعداد Supabase
1. افتح مشروع Supabase ثم Project Settings > API.
2. انسخي Project URL و anon/public key إلى `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. من Authentication > URL Configuration أضف رابط موقعك إلى Site URL، وأضف:
   - `http://localhost:3000/**`
   - رابط موقعك الفعلي مع `/**`

## 2) Google
من Authentication > Providers > Google فعّلي المزود وأضف Client ID و Client Secret من Google Cloud. استخدمي Callback URL الذي يعرضه Supabase في إعدادات Google Cloud.

## 3) Facebook
من Authentication > Providers > Facebook فعّلي المزود وأضف App ID و App Secret من تطبيق Meta for Developers. في إعدادات Facebook ضعي Valid OAuth Redirect URI الذي يعرضه Supabase حرفياً. قد تتطلب Meta مراجعة/نشر التطبيق قبل إتاحته للجميع.

## 4) الصور الشخصية
من Storage أنشئ bucket باسم `avatars` واجعله Public حتى تظهر الصور الشخصية. ثم أضف السياسات التالية في SQL Editor. القراءة عامة لعرض الصور، أما الرفع والتعديل والحذف فمحصورة بمجلد المستخدم نفسه:

```sql
create policy "Avatar images are publicly readable"
on storage.objects for select
to public
using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can update their own avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can delete their own avatar"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);
```

من إعدادات الـ bucket حدد الحد الأقصى لحجم الملف إلى 3 MB، والأنواع المسموحة: `image/jpeg`, `image/png`, `image/webp`, `image/gif`. اجعل bucket باسم `avatars` من النوع Public حتى تعمل روابط العرض. لا تجعل سياسات الرفع أو التعديل عامة.


## ملاحظات مهمة
- الموقع لا يخزن كلمات المرور بنفسه؛ Supabase Auth يتولى المصادقة وتغيير كلمة المرور وروابط الاستعادة.
- تعديل الاسم والصورة يحفظهما في `user_metadata` للمستخدم.
- Google وFacebook يحتاجان إعداد بيانات المطور الخاصة بكل مزود في Supabase؛ إضافة الزر في الموقع وحدها لا تكفي.
- المستخدم الذي سجّل عبر Google أو Facebook لا يملك بالضرورة كلمة مرور محلية في الموقع. لتعيين كلمة مرور لحسابه يمكنه استخدام مسار استعادة/تعيين كلمة المرور إذا كان مزود المصادقة وإعدادات البريد تسمح بذلك.


## 5) رموز استعادة كلمة المرور وتأكيد تغييرها

### استعادة كلمة المرور برمز تحقق عبر البريد
1. افتح Authentication > Email Templates > Reset Password.
2. عدّل قالب الرسالة ليعرض الرمز بدلاً من رابط الاستعادة، باستخدام المتغير `{{ .Token }}`. مثال لمحتوى الرسالة:

```html
<h2>استعادة كلمة المرور</h2>
<p>رمز التحقق الخاص بك هو:</p>
<h1>{{ .Token }}</h1>
<p>إذا لم تطلب استعادة كلمة المرور، تجاهل هذه الرسالة.</p>
```

3. احفظ القالب. صفحة ملفّي سترسل طلب الاستعادة، ثم تتحقق من الرمز عبر Supabase قبل إظهار خطوة كلمة المرور الجديدة.

### تأكيد تغيير كلمة المرور من داخل الحساب
1. من Authentication > Settings أو Sign In / Providers > Email (قد يختلف مكان الإعداد حسب لوحة التحكم)، فعّلي خيار **Secure password change**.
2. عند اختيار تغيير كلمة المرور، يطلب الموقع من Supabase إرسال رمز إعادة التحقق إلى البريد. لا تُحدّث كلمة المرور إلا بعد إرسال الرمز وإدخاله بشكل صحيح.

> ملاحظة: اختبار إرسال البريد فعلياً يعتمد على إعدادات البريد في مشروع Supabase. خدمة البريد الافتراضية لها حدود إرسال، وقد تحتاجين إلى SMTP موثوق عند النشر.

### رمز إضافي بعد تسجيل الدخول
إرسال رمز ثانٍ بعد كلمة المرور في كل تسجيل دخول (مع خيار تذكّر الأجهزة) ليس مفعّلاً في هذه النسخة. لا يكفي إظهار خانة رمز في الواجهة؛ يجب فرض التحقق من جهة موثوقة قبل اعتبار الجلسة مصادقاً عليها. لا تفعّلي هذا كأنه جاهز قبل إضافة تدفق MFA/خادم موثوق واختباره.

## 6) تصميم رسائل البريد باسم ملفّي

من لوحة Supabase افتح **Authentication > Email Templates > Reset Password** ثم:
- Subject: `رمز استعادة كلمة المرور | ملفّي`
- انسخي محتوى الملف `SUPABASE_EMAIL_TEMPLATE.html` في خانة Message.
- تأكدي أن القالب يحتوي `{{ .Token }}` لعرض رمز التحقق، وليس رابط `{{ .ConfirmationURL }}`.

لتغيير اسم المرسل وعنوان البريد الذي يظهر للمستخدم (بدلاً من عنوان Supabase الافتراضي)، افتح **Project Settings > Authentication > SMTP Settings** واربطي خدمة SMTP ببريد مخصص تابع لنطاق موقعك بعد امتلاك النطاق. بعدها حدد Sender name باسم `ملفّي | MALAFI` وعنوان إرسال تابع لنطاقك. تغيير شكل الرسالة وحده لا يغيّر عنوان المرسل.

> ملاحظة: لا تضعي كلمة مرور SMTP أو مفاتيحها في ملفات الموقع أو GitHub؛ تُضاف داخل إعدادات Supabase فقط.


## 7) ملاحظات أمان مهمة في v16

- التسجيل في الواجهة يطلب رمز Supabase من نوع `signup`، ولا يعتبر الحساب جاهزاً قبل نجاح `verifyOtp`. يجب تفعيل تأكيد البريد الإلكتروني في Authentication > Sign In / Providers > Email (Confirm email)، وضبط قالب Confirm signup ليعرض `{{ .Token }}`.
- استعادة كلمة المرور وتغييرها يطلبان رمز recovery، ثم لا تظهر حقول كلمة المرور الجديدة إلا بعد نجاح `verifyOtp` ووجود جلسة استعادة صالحة.
- فحص الإيميل المكرر من الواجهة يعتمد على رد Supabase؛ لا يمكن كشف وجود كل بريد بشكل قطعي إذا كانت حماية منع تعداد الحسابات مفعّلة، وهذا مقصود لحماية خصوصية المستخدمين. لا تعتمدي على فحص الواجهة وحده كحاجز أمني.
- **رمز إضافي بالبريد بعد كلمة المرور في كل تسجيل دخول غير مفعّل في هذه النسخة.** Supabase لا يوفر البريد كعامل MFA جاهز في هذا التدفق. تنفيذه بشكل آمن يحتاج تدفقاً موثوقاً من جهة الخادم (مثل Supabase Edge Function) يربط نجاح كلمة المرور بإصدار الرمز والتحقق منه قبل إنشاء جلسة صالحة. لا تضيفي تحققاً شكلياً في المتصفح ولا تخزني حالة التحقق في localStorage.
- `AuthGate` يتحقق من المستخدم عبر `auth.getUser()` قبل عرض الصفحات، لكنه حارس واجهة فقط. أي بيانات خاصة مستقبلية يجب حمايتها بسياسات RLS في قاعدة البيانات أو تحقق خادمي، لا بإخفاء الصفحات فقط.
- لا تضعي `service_role` أو أسرار SMTP أو مفاتيح خاصة في متغيرات `NEXT_PUBLIC_` أو في GitHub.
