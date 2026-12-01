from odoo import fields, models


class EdusaasSocialAccount(models.Model):
    _name = "edusaas.social.account"
    _description = "حساب سوشيال ميديا"
    _order = "name"

    name = fields.Char(string="الاسم", required=True)
    platform = fields.Selection(
        [
            ("facebook", "فيسبوك"),
            ("instagram", "إنستجرام"),
            ("tiktok", "تيك توك (نشر يدوي)"),
            ("youtube", "يوتيوب (نشر يدوي)"),
            ("whatsapp", "واتساب (نشر يدوي)"),
            ("linkedin", "لينكدإن (نشر يدوي)"),
        ],
        string="المنصّة",
        required=True,
        default="facebook",
    )
    page_id = fields.Char(
        string="معرّف صفحة فيسبوك (Page ID)",
        help="مطلوب للنشر على فيسبوك.",
    )
    ig_user_id = fields.Char(
        string="معرّف حساب إنستجرام للأعمال (IG User ID)",
        help="مطلوب للنشر على إنستجرام.",
    )
    access_token = fields.Char(
        string="رمز الوصول (Access Token)",
        groups="edusaas.group_edusaas_manager",
        help="رمز وصول الصفحة من Meta. بيانات حسّاسة — للمديرين فقط.",
    )
    api_version = fields.Char(
        string="إصدار Graph API",
        default="v21.0",
        required=True,
    )
    is_api = fields.Boolean(
        string="نشر تلقائي", compute="_compute_is_api",
        help="فيسبوك وإنستجرام فقط يُنشر عليهما تلقائيًا. الباقي ننشره يدويًا ويُذكّرنا النظام بالموعد.",
    )
    profile_url = fields.Char(string="رابط الصفحة العام", help="يظهر في أسفل موقع المنصة لو أضفته.")
    active = fields.Boolean(string="نشِط", default=True)
    note = fields.Text(string="ملاحظات")
    post_ids = fields.One2many(
        "edusaas.social.post", "account_id", string="المنشورات"
    )
    posts_count = fields.Integer(
        string="عدد المنشورات", compute="_compute_posts_count"
    )

    def _compute_is_api(self):
        for rec in self:
            rec.is_api = rec.platform in ("facebook", "instagram")

    def _compute_posts_count(self):
        for rec in self:
            rec.posts_count = len(rec.post_ids)
