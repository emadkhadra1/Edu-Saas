{
    "name": "EduSaaS — بيانات تجريبية",
    "version": "19.0.1.0.1",
    "summary": "سناتر ومعلمون وطلاب ومجموعات وحصص وامتحانات ومدفوعات تجريبية بصور ومحتوى",
    "author": "EduSaaS",
    "category": "Education",
    "license": "LGPL-3",
    "depends": [
        "edusaas", "edusaas_education", "edusaas_attendance", "edusaas_payments",
        "edusaas_insights", "edusaas_live", "edusaas_website",
    ],
    "data": ["security/ir.model.access.csv", "views/loader_views.xml"],
    "installable": True,
}
