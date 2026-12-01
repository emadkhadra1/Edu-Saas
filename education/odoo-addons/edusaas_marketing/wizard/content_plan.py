from datetime import timedelta

from odoo import _, fields, models
from odoo.exceptions import UserError

from ..models.content_bank import BANK, CTA


class EdusaasContentPlan(models.TransientModel):
    _name = "edusaas.content.plan"
    _description = "تجهيز خطة محتوى"

    account_ids = fields.Many2many(
        "edusaas.social.account", string="الحسابات", required=True,
        help="هيتعمل بوست لكل حساب في كل يوم.",
    )
    campaign_id = fields.Many2one("edusaas.campaign", string="الحملة")
    date_start = fields.Date(string="أول يوم نشر", required=True, default=lambda s: fields.Date.today() + timedelta(days=1))
    days = fields.Integer(string="عدد الأيام", default=14, required=True)
    hour = fields.Integer(string="ساعة النشر (بتوقيت القاهرة)", default=20)
    with_ai = fields.Boolean(
        string="أعيد صياغة كل نص بالذكاء الاصطناعي", default=False,
        help="لو مقفول بتتحمّل النصوص الجاهزة من بنك المحتوى بدون تكلفة.",
    )

    def action_generate(self):
        self.ensure_one()
        if not (1 <= self.days <= 60):
            raise UserError(_("عدد الأيام بين 1 و60."))
        Post = self.env["edusaas.social.post"]
        tz_offset = 2  # القاهرة (ثابتة تقريبًا؛ يمكن تعديل الموعد من المنشور)
        created = Post
        for i in range(self.days):
            pillar, title, body = BANK[i % len(BANK)]
            day = self.date_start + timedelta(days=i)
            when = fields.Datetime.to_datetime(day) + timedelta(hours=self.hour - tz_offset)
            for acc in self.account_ids:
                post = Post.create({
                    "name": title, "message": body % CTA if "%s" in body else body,
                    "account_id": acc.id, "scheduled_date": when, "pillar": pillar,
                    "campaign_id": self.campaign_id.id,
                })
                post.action_copy_link()
                if self.with_ai:
                    try:
                        post.action_ai_write()
                    except UserError:
                        pass
                created |= post
        return {
            "type": "ir.actions.act_window", "name": _("المنشورات المجهّزة"),
            "res_model": "edusaas.social.post", "view_mode": "calendar,list,form",
            "domain": [("id", "in", created.ids)],
        }
