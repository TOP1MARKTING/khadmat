# Search Console — بعد اعتماد النشر

لا تُعتبر قابلية الزحف إثباتًا للفهرسة.

1. ثبّت الدومين الأساسي `https://www.saedniksa.com` (HTTPS + تحويلات بدون حلقات).
2. أضف الخاصية في Google Search Console (تفضيل Domain أو URL-prefix على www).
3. أكمل التحقق من الملكية (DNS TXT أو ملف HTML — حسب اختيارك).
4. أرسل الخريطة: `https://www.saedniksa.com/sitemap.xml`
   - تضم: الصفحات الثابتة + **27** دليل مهنة + **24** مدينة + كل المقالات المنشورة
   - مع `<lastmod>` — بدون `/sa/*`
5. راقب التغطية:
   - `/sa/*` = `noindex,follow` (تمرير الروابط دون فهرسة)
   - فلاتر `?service=` / `?category=` = `noindex,follow`
   - مقالات جديدة تظهر بعد **Deploy Hook** (إعادة بناء) عند النشر من `/admin`
6. اختبر عناوين/أوصاف والمحتوى من HTML الأول (بدون JS) بعد النشر.

## Deploy Hook (مقالات Firebase)

1. في Vercel → Project → Settings → Git → Deploy Hooks: أنشئ Hook باسم `article-publish`.
2. ضع الرابط في متغير البيئة على السيرفر: `VERCEL_DEPLOY_HOOK` (ويُقبل `VITE_VERCEL_DEPLOY_HOOK` كاسم احتياطي).
3. عند نشر أو إلغاء نشر أو تعديل مهنة أو مقال أو صورة من الأدمن يُستدعى الـ Hook بعد 60 ثانية من آخر حفظ، مرة واحدة. فشل البناء يظهر في لوحة الأدمن.

`robots.txt` يشير للخريطة. المسودات محمية بقواعد Firestore + عدم العرض العام.
