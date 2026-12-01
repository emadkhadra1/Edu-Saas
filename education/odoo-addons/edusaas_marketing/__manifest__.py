{
    "name": "EduSaaS Marketing",
    "version": "19.0.1.0.0",
    "summary": "إدارة التسويق: حسابات، تقويم منشورات، حملات، كتابة بالذكاء الاصطناعي، وتتبّع الاستفسارات",
    "description": """
EduSaaS — وحدة التسويق عبر السوشيال ميديا (المرحلة 4).

تتيح إنشاء منشورات تسويقية وجدولتها ونشرها تلقائيًا على
صفحات فيسبوك وحسابات إنستجرام للأعمال عبر Meta Graph API.

ملاحظة مهمة (Odoo Community):
وحدة "Social Marketing" الرسمية متاحة في إصدار Enterprise فقط، لذلك
هذه الوحدة مخصّصة كبديل لمجتمع Odoo. لتفعيل النشر الفعلي تحتاج إلى:
1) حساب Meta Business + تطبيق على Meta for Developers.
2) موافقة Meta على صلاحيات النشر (مراجعة التطبيق) — إجراء خارجي قد يستغرق وقتًا.
3) ربط صفحة فيسبوك + حساب إنستجرام للأعمال والحصول على رمز وصول (Access Token).
قبل توفّر هذه البيانات، يمكنك إنشاء المنشورات وجدولتها كمسودّات جاهزة للربط.
""",
    "author": "EduSaaS",
    "website": "https://edusaas.example",
    "category": "Marketing",
    "license": "LGPL-3",
    "depends": ["edusaas", "mail", "edusaas_website"],
    "external_dependencies": {"python": ["requests"]},
    "data": [
        "security/ir.model.access.csv",
        "data/ir_cron.xml",
        "views/social_account_views.xml",
        "views/campaign_views.xml",
        "views/social_post_views.xml",
        "views/menus.xml",
    ],
    "application": False,
    "installable": True,
}
