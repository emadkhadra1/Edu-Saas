{
    "name": "EduSaaS — الموقع العام و SEO",
    "version": "19.0.1.0.0",
    "summary": "صفحات عامة للمدرّسين والسناتر مع تحسين محركات البحث (SEO)",
    "description": """
المرحلة 3 من منصة EduSaaS: صفحات عامة (Public) لملفات المدرّسين والسناتر
على موديول website المجاني، مع عناوين ووصف ميتا وروابط ودّية وبطاقات
المشاركة (Open Graph / Twitter) وخريطة الموقع (sitemap) — كلها متاحة في
نسخة Community. تسويق فيسبوك/إنستجرام يأتي في مرحلة لاحقة.
""",
    "author": "EduSaaS",
    "website": "https://edusaas.example",
    "category": "Website",
    "license": "LGPL-3",
    "depends": ["edusaas", "website"],
    "data": [
        "security/ir.model.access.csv",
        "security/website_security.xml",
        "views/templates.xml",
        "views/website_menus.xml",
        "views/backend_views.xml",
    ],
    "application": False,
    "installable": True,
}
