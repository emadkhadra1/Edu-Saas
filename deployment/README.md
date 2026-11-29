# النشر التلقائي على Hetzner

كل push على `main` يغيّر إضافات Odoo ← GitHub Actions يرفعها للسيرفر، يأخذ نسخة احتياطية، يحدّث الموديولات المثبّتة ويعيد تشغيل Odoo.

## الإعداد (مرة واحدة، بدون إرسال أي كلمة سر لأحد)
1. على جهازك أو من Hetzner Console: `ssh-keygen -t ed25519 -f deploy_key -N ""` (مفتاح مخصص للنشر فقط).
2. في Hetzner Console (Console على السيرفر): شغّل
   `bash bootstrap-server.sh` (يقرأ المفتاح العام من `deployment/deploy-key.pub`) ثم جرّب الدخول بـ `ssh -i deploy_key deploy@IP` من نافذة ثانية، وبعدها أعد التشغيل مع `--lock-ssh`.
3. في GitHub: Settings ← Secrets and variables ← Actions:
   - **Secrets**: `SERVER_HOST` (178.104.83.32)، `SERVER_USER` (deploy)، `SERVER_SSH_KEY` (محتوى deploy_key الخاص)، `SERVER_KNOWN_HOSTS` (ناتج `ssh-keyscan -t ed25519 178.104.83.32`).
   - **Variables**: `ODOO_DB` (اسم القاعدة)، `ODOO_CONTAINER` (افتراضي odoo19)، `POSTGRES_CONTAINER` (للنسخ الاحتياطي).
4. شغّل الـ workflow يدويًا من تبويب Actions، أو اعمل push.

ملاحظة: أول تثبيت لأي موديول جديد يتم من Odoo ← التطبيقات (Apps) بعد تحديث قائمة التطبيقات؛ النشر التلقائي يحدّث فقط ما هو مثبّت.
