{
    "name": "EduSaaS - الحصص أونلاين",
    "version": "19.0.1.0.0",
    "summary": "دخول الحصة أونلاين برابط شخصي للطالب مع التحقق من الاشتراك والسداد وتسجيل الحضور",
    "category": "Education",
    "author": "EduSaaS",
    "license": "LGPL-3",
    "depends": ["edusaas", "edusaas_education", "edusaas_attendance"],
    "data": [
        "security/ir.model.access.csv",
        "views/live_session_views.xml",
    ],
    "post_init_hook": "post_init_hook",
    "installable": True,
    "application": False,
}
