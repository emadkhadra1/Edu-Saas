from odoo import api, models


class EdusaasExamResult(models.Model):
    _inherit = "edusaas.exam.result"

    @api.model_create_multi
    def create(self, vals_list):
        records = super().create(vals_list)
        records._award()
        return records

    def write(self, vals):
        res = super().write(vals)
        if "score" in vals:
            self._award()
        return res

    def _award(self):
        for rec in self:
            rec.student_id._award_badges_for(rec)
