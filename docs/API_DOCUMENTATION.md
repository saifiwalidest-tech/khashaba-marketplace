# KHASHABA REST API DOCUMENTATION

Base URL: `http://127.0.0.1:5000/api`

## 1. المصادقة والحسابات (Authentication)
- `POST /auth/register` : تسجيل مستخدم جديد وتوليد رمز OTP.
- `POST /auth/verify-email` : تأكيد البريد الإلكتروني بواسطة OTP وتوليد JWT Token.
- `POST /auth/login` : تسجيل الدخول الآمن ودعم المصادقة الثنائية 2FA.
- `GET /auth/me` : جلب الملف الشخصي للمستخدم الحالي (مطلوب Bearer Token).
- `POST /auth/switch-role` : التبديل بين الأدوار المصرح بها للمستخدم.
- `POST /auth/verify-professional` : رفع وثائق السجل التجاري والـ NIF للتوثيق.
- `GET /auth/demo-accounts` : قائمة الحسابات التجريبية للعرض والمناقشة.

## 2. سوق المخلفات (Wood Waste Exchange)
- `GET /waste` : جلب عروض المخلفات مع إمكانية التصفية (`categoryId`, `wilaya`, `maxMoisture`, `isQuarantine`, `search`).
- `GET /waste/categories` : جلب فئات المخلفات الخشبية (نشارة، رقائق، قصاصات، طبالي، عزل بيئي).
- `GET /waste/:id` : تفاصيل عرض المخلفات ومعلومات المورد.
- `POST /waste` : نشر عرض مخلفات جديد مع التحقق الإلزامي من الأخشاب المعالجة كيميائياً.
- `POST /waste/smart-match` : خوارزمية المطابقة الذكية بين العرض والطلب وحساب المسافات وتكلفة الشحن وانبعاثات CO2.

## 3. سوق المنتجات المستدامة (Green Products)
- `GET /products` : جلب كتالوج المنتجات المستدامة.
- `GET /products/categories` : فئات المنتجات (ألواح مركبة، عوازل، كبائن وأكشاك، أثاث).
- `GET /products/:id` : تفاصيل المنتج مع نتائج الفحوصات المخبرية ونسبة المواد المسترجعة.
- `POST /products` : إضافة منتج جديد (خاص بالمصانع والبائعين المعتمدين).
- `POST /products/:id/reviews` : تقييم المنتج بعد الشراء الفعلي.

## 4. أداة تخصيص وحدات البناء (3D Configurator)
- `GET /configurator/options` : خيارات التخصيص وقواعد التسعير ومعدل الرسم على القيمة المضافة.
- `POST /configurator/calculate` : حساب التكلفة التقديرية بدقة لحظياً والأثر البيئي (كغ خشب مسترجع + كغ CO2 متجنب).
- `POST /configurator/save-quotation` : حفظ عرض السعر الرسمي وتوليد مستند PDF برقم تسلسلي.

## 5. اللوجستيك الأخضر والعكسي (Green Logistics)
- `GET /logistics/requests` : جلب طلبات الجمع الميداني للمخلفات.
- `POST /logistics/requests` : إنشاء طلب استلام مخلفات جديد.
- `POST /logistics/requests/:id/assign` : إسناد طلب الجمع لناقل لوجستي معتمد وتعيين المركبة.
- `PUT /logistics/requests/:id/status` : تحديث حالة الجمع وتوثيق وصل القبّان الإلكتروني.
- `POST /logistics/verify-qr` : التحقق المشفر من رمز QR لإثبات التسليم والاستلام.
- `GET /logistics/route-optimization` : مقترحات تحسين المسارات لتوفير استهلاك الوقود والانبعاثات.

## 6. إدارة الإنتاج والجودة (ERP مصغر)
- `GET /production/orders` : جلب أوامر الإنتاج ودفعات التصنيع.
- `POST /production/orders` : إنشاء دفعة تصنيع جديدة وتفعيل مسار المراحل العشر.
- `PUT /production/orders/:id/advance-stage` : تأكيد اكتمال إحدى مراحل الإنتاج العشر.
- `POST /production/quality-tests` : تسجيل نتائج الفحوصات المخبرية (كثافة، انحناء، رطوبة، فورمالدهيد E0).

## 7. الطلبات وتتبع الشحنات (Orders & Tracking)
- `GET /orders` : جلب طلبات المستخدم الحالي أو جميع الطلبات للإدارة.
- `GET /orders/track/:query` : تتبع الشحنة برقم الطلب مع عرض الخط الزمني الميداني.
- `POST /orders/checkout` : إنشاء طلب شراء واحتساب تكاليف الشحن من بسكرة والـ TVA.
- `PUT /orders/:id/timeline` : تحديث مراحل شحن الطلب.

## 8. الدفع الإلكتروني (Payments Engine)
- `GET /payments/config` : بوابات الدفع الوطنية المدعومة وحالة بيئة الاختبار Sandbox.
- `POST /payments/process-sandbox` : محاكاة معالجة الدفع عبر SATIM / CIB / EDAHABIA.
- `GET /payments/invoices/:orderId` : توليد الفاتورة القانونية الكاملة متضمنة RC و NIF.

## 9. الأثر البيئي والشهادات الرقمية (Environmental Impact)
- `GET /impact/metrics` : المؤشرات التراكمية الحية للأثر البيئي.
- `GET /impact/verify/:certNumber` : فحص صلاحية الشهادة البيئية عبر الـ QR Code.
- `GET /impact/certificates` : دليل الشهادات الصادرة.
- `POST /impact/certificates` : إصدار شهادة مساهمة بيئية جديدة.

## 10. المساعد الذكي (KHASHABA AI)
- `POST /ai/chat` : محادثة تفاعلية ثلاثية اللغات (عربية، فرنسية، إنجليزية) حول تصنيف الأخشاب والتسعير واللوجستيك.
