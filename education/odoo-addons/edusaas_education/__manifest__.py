{
    "name": "EduSaaS — العملية التعليمية",
    "version": "19.0.1.0.0",
    "summary": "الدروس والامتحانات والواجبات والحصص المباشرة",
    "description": """
المرحلة 1 من منصة EduSaaS: إدارة الدروس، الامتحانات ونتائجها،
الواجبات، والحصص المباشرة. يعتمد على الموديول الأساسي edusaas.
""",
    "author": "EduSaaS",
    "website": "https://edusaas.example",
    "category": "Education",
    "license": "LGPL-3",
    "depends": ["edusaas"],
    "data": [
        "security/ir.model.access.csv",
        "views/lesson_views.xml",
        "views/exam_views.xml",
        "views/assignment_views.xml",
        "views/live_session_views.xml",
        "views/menus.xml",
    ],
    "application": False,
    "installable": True,
}
