# ملعبك — Malabak Full Stack

منصة حجز ملاعب كرة القدم، بواجهة React وواجهة API باستخدام Node.js/Express وقاعدة بيانات MongoDB.

## المتطلبات
- Windows 10/11 أو macOS/Linux.
- Node.js 20.19+ أو 22.12+.
- MongoDB Community Server محليًا، أو MongoDB Atlas.
- VS Code (اختياري، لكنه مناسب للتطوير).

## تشغيل أول مرة على Windows (الطريقة الأسهل)
1. فك ضغط المشروع وافتح مجلد `depiproject-fullstack` في VS Code.
2. افتح Terminal من `Terminal > New Terminal`، وتأكد أن الطرفية PowerShell.
3. نفّذ:

   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\setup.ps1
   ```

   ينشئ هذا الأمر ملفات `.env` من ملفات الأمثلة، ويفحص خدمة MongoDB، ثم يثبت مكتبات الواجهة والـ API. إذا لم تكن MongoDB مثبتة، سيخبرك بذلك؛ السكربت لا يثبت برامج النظام تلقائيًا.
4. شغّل المشروع:

   ```powershell
   .\start.ps1
   ```

5. افتح `http://localhost:5173`.
6. افحص اتصال الـ API من `http://localhost:5000/api/health`؛ يجب أن يظهر JSON يحتوي على `status: "ok"`.

## إعداد MongoDB

### MongoDB محلي
- ثبّت MongoDB Community Server.
- تأكد أن خدمة Windows المسماة `MongoDB` تعمل، أو أن MongoDB يستمع على `127.0.0.1:27017`.
- الإعداد الافتراضي في `server/.env`:

  ```env
  MONGODB_URI=mongodb://127.0.0.1:27017/malabak
  ```

### MongoDB Atlas
- أنشئ قاعدة بيانات في MongoDB Atlas وخذ connection string.
- ضع الرابط في `MONGODB_URI` داخل `server/.env` بدل الرابط المحلي.
- لا تشارك ملف `.env` أو كلمة مرور قاعدة البيانات مع أي شخص.

## تشغيل يدوي بدون السكربتات

```powershell
npm install
npm --prefix server install
Copy-Item .env.example .env
Copy-Item server/.env.example server/.env
npm run dev:all
```

إذا كانت ملفات `.env` موجودة بالفعل، لا تستبدلها؛ احتفظ بإعداداتك الحالية.

## الروابط
- Frontend: `http://localhost:5173`
- API health: `http://localhost:5000/api/health`
- API base: `http://localhost:5000/api`

## حساب صاحب الملعب التجريبي
- Email: `owner@mal3ab.app`
- Password: `owner1234`

هذا حساب محلي للتجربة فقط. غيّر بياناته قبل أي نشر عام، ولا تستخدم كلمة المرور التجريبية في بيئة حقيقية.

## أوامر مفيدة
- `npm run dev` — تشغيل الواجهة فقط.
- `npm run server:dev` — تشغيل الـ API فقط.
- `npm run dev:all` — تشغيل الاثنين معًا.
- `npm run build` — بناء نسخة الإنتاج للواجهة.
- `npm test` — تشغيل اختبارات Vitest.

## ملاحظات عن نطاق التكامل الحالي
- تسجيل الحساب وتسجيل الدخول يستخدمان API وMongoDB، وكلمات المرور تُخزّن باستخدام bcrypt، والجلسات تعتمد على JWT.
- حجوزات صفحة الحجز الرئيسية ولوحة المالك وبعض بيانات تقسيم الفاتورة متصلة بالـ API.
- قسم جدول المواعيد `/slots` ما زال يستخدم `localStorage`، لذلك لا تعتبر كل أجزاء التطبيق مترحّلة إلى MongoDB بالكامل.
- بيانات الملاعب في البحث تبدأ من بيانات تجريبية؛ لا توجد خدمة خارجية حقيقية لجلب الملاعب في الإعداد الافتراضي.
- لا يوجد تكامل بوابة دفع حقيقية ضمن هذا المشروع.
