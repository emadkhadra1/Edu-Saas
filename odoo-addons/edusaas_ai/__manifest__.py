{
    "name": "EduSaaS — الذكاء الاصطناعي",
    "version": "19.0.1.0.0",
    "summary": "مولّد امتحانات، تقارير أولياء الأمور، وقراءة إيصالات التحويل بالذكاء الاصطناعي",
    "description": """
طبقة ذكاء اصطناعي موحّدة (Claude API) فوق منصة EduSaaS:
- مولّد أسئلة امتحانات وواجبات من المنهج أو من نص يلصقه المدرّس.
- تقرير أسبوعي/شهري لولي الأمر بالعامية المصرية، جاهز للإرسال عبر واتساب بعد مراجعة المدرّس.
- قراءة صورة إيصال إنستاباي واستخراج المبلغ والمرجع (للمراجعة البشرية فقط، لا يؤكد الدفع تلقائيًا).
- سجل استهلاك لكل سنتر وحدّ شهري، وإعدادات المفتاح والنماذج.
كل مخرجات الذكاء الاصطناعي مسودات يراجعها إنسان قبل الاعتماد أو الإرسال.
""",
    "author": "EduSaaS",
    "website": "https://edusaas.example",
    "category": "Education",
    "license": "LGPL-3",
    "depends": ["edusaas", "edusaas_education", "edusaas_payments"],
    "data": [
        "security/ir.model.access.csv",
        "views/generation_views.xml",
        "views/usage_views.xml",
        "views/settings_views.xml",
        "views/wizard_views.xml",
        "views/inherit_views.xml",
        "views/menus.xml",
    ],
    "application": False,
    "installable": True,
}
