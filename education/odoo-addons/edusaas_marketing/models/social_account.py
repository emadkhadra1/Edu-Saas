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
    active = fields.Boolean(string="نشِط", default=True)
    note = fields.Text(string="ملاحظات")
    post_ids = fields.One2many(
        "edusaas.social.post", "account_id", string="المنشورات"
    )
    posts_count = fields.Integer(
        string="عدد المنشورات", compute="_compute_posts_count"
    )

    def _compute_posts_count(self):
        for rec in self:
            rec.posts_count = len(rec.post_ids)
