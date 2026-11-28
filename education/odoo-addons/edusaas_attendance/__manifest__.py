{
    "name": "EduSaaS — الباركود والحضور",
    "version": "19.0.1.0.0",
    "summary": "كارت بباركود لكل طالب وبوابة دخول للسنتر مع سجل حضور",
    "description": """
باركود فريد لكل طالب (Code128) مع كارت للطباعة، وصفحة بوابة /edusaas/gate
تعمل بقارئ باركود (يكتب كلوحة مفاتيح) أو بكاميرا الموبايل، وتسجّل الحضور
وتمنع الدخول (اختياريًا لكل سنتر) عند وجود مدفوعات متأخرة.
""",
    "author": "EduSaaS",
    "website": "https://edusaas.example",
    "category": "Education",
    "license": "LGPL-3",
    "depends": ["edusaas"],
    "data": [
        "security/ir.model.access.csv",
        "data/barcode_sequence.xml",
        "report/student_card.xml",
        "views/student_views.xml",
        "views/center_views.xml",
        "views/attendance_views.xml",
        "views/menus.xml",
    ],
    "post_init_hook": "post_init_hook",
    "application": False,
    "installable": True,
}
