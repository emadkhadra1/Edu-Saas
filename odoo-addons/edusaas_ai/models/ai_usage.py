from odoo import api, fields, models

FEATURES = [
    ("exam", "مولّد الامتحانات"),
    ("parent_report", "تقرير ولي الأمر"),
    ("receipt", "قراءة الإيصال"),
    ("other", "أخرى"),
]


class EdusaasAiUsage(models.Model):
    _name = "edusaas.ai.usage"
    _description = "سجل استهلاك الذكاء الاصطناعي"
    _order = "create_date desc, id desc"

    feature = fields.Selection(FEATURES, string="الميزة", required=True, index=True)
    model = fields.Char(string="النموذج")
    input_tokens = fields.Integer(string="توكن الإدخال")
    output_tokens = fields.Integer(string="توكن الإخراج")
    total_tokens = fields.Integer(
        string="الإجمالي", compute="_compute_total", store=True
    )
    user_id = fields.Many2one("res.users", string="المستخدم")
    center_id = fields.Many2one("edusaas.center", string="السنتر", index=True)

    @api.depends("input_tokens", "output_tokens")
    def _compute_total(self):
        for rec in self:
            rec.total_tokens = rec.input_tokens + rec.output_tokens
