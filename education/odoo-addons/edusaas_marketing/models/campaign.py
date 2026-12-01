from odoo import fields, models


class EdusaasCampaign(models.Model):
    _name = "edusaas.campaign"
    _description = "حملة تسويقية"
    _inherit = ["mail.thread"]
    _order = "date_start desc, id desc"

    name = fields.Char(string="اسم الحملة", required=True, tracking=True)
    goal = fields.Text(string="الهدف")
    audience = fields.Selection(
        [("center", "أصحاب السناتر"), ("teacher", "المدرّسون المستقلون"), ("parent", "أولياء الأمور")],
        string="الجمهور", default="center",
    )
    date_start = fields.Date(string="تبدأ")
    date_end = fields.Date(string="تنتهي")
    budget = fields.Float(string="الميزانية (ج.م)")
    post_ids = fields.One2many("edusaas.social.post", "campaign_id", string="المنشورات")
    posts_count = fields.Integer(compute="_compute_counts", string="المنشورات")
    leads_count = fields.Integer(compute="_compute_counts", string="الاستفسارات")
    state = fields.Selection(
        [("draft", "تخطيط"), ("running", "شغّالة"), ("done", "منتهية")],
        string="الحالة", default="draft", tracking=True,
    )

    def _compute_counts(self):
        Inquiry = self.env["edusaas.inquiry"].sudo()
        for rec in self:
            rec.posts_count = len(rec.post_ids)
            codes = rec.post_ids.mapped("source_code")
            codes = [c for c in codes if c]
            rec.leads_count = Inquiry.search_count([("source", "in", codes)]) if codes else 0

    def action_start(self):
        self.write({"state": "running"})

    def action_done(self):
        self.write({"state": "done"})
