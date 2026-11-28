from odoo import api, fields, models


class EdusaasCenter(models.Model):
    _inherit = "edusaas.center"

    ai_monthly_token_limit = fields.Integer(
        string="حد الذكاء الاصطناعي الشهري (توكن)",
        help="0 = يُستخدم الحد الافتراضي من الإعدادات.",
    )
    ai_tokens_used = fields.Integer(
        string="المستهلك هذا الشهر (توكن)", compute="_compute_ai_tokens_used"
    )

    @api.depends()
    def _compute_ai_tokens_used(self):
        start = self.env["edusaas.ai.service"]._month_start()
        groups = self.env["edusaas.ai.usage"].sudo()._read_group(
            [("center_id", "in", self.ids), ("create_date", ">=", start)],
            groupby=["center_id"],
            aggregates=["total_tokens:sum"],
        )
        used = {center.id: total for center, total in groups}
        for rec in self:
            rec.ai_tokens_used = used.get(rec.id, 0)
