{
    "name": "EduSaaS",
    "version": "19.0.1.0.0",
    "summary": "منصة EduSaaS التعليمية — النواة الأساسية",
    "description": """
EduSaaS — منصة تعليمية للمدرّسين والسناتر والطلاب وأولياء الأمور (السوق المصري).
المرحلة 0 (النواة): النماذج الأساسية والصلاحيات والأدوار.
""",
    "author": "EduSaaS",
    "website": "https://edusaas.example",
    "category": "Education",
    "license": "LGPL-3",
    "depends": ["base", "mail"],
    "data": [
        "security/edusaas_security.xml",
        "security/ir.model.access.csv",
        "views/center_views.xml",
        "views/teacher_views.xml",
        "views/student_views.xml",
        "views/parent_views.xml",
        "views/group_views.xml",
        "views/enrollment_views.xml",
        "views/subscription_views.xml",
        "views/menus.xml",
    ],
    "application": True,
    "installable": True,
}
