{
    "name": "EduSaaS — المدفوعات والمستحقات",
    "version": "19.0.1.1.0",
    "summary": "تحصيل المدفوعات (ماركت بليس) ومحفظة مستحقات المدرّسين والسناتر",
    "description": """
المرحلة 2 من منصة EduSaaS: المنصّة تُحصّل الأموال أولاً ثم تُسوّيها
للمدرّس أو السنتر (نموذج ماركت بليس / مشاركة الإيراد).
يشمل: تحصيل المدفوعات (فيزا، محفظة إلكترونية، فوري، ميزة، إنستاباي بمراجعة
الإيصال، ونقدًا بإيصال وتقفيل وردية)، احتساب العمولة
والصافي، ومحفظة المستحقات لكل مدرّس/سنتر مع تسوية يدوية — جاهزة للربط
لاحقاً ببوابة دفع مصرية (Paymob/Kashier/Accept).
""",
    "author": "EduSaaS",
    "website": "https://edusaas.example",
    "category": "Education",
    "license": "LGPL-3",
    "depends": ["edusaas"],
    "data": [
        "security/ir.model.access.csv",
        "data/payment_sequence.xml",
        "views/report_cash_receipt.xml",
        "views/payment_views.xml",
        "views/payout_views.xml",
        "views/teacher_views.xml",
        "views/center_views.xml",
        "views/cash_closing_views.xml",
        "views/menus.xml",
    ],
    "application": False,
    "installable": True,
}
