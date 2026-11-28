from odoo import models


class EdusaasTeacher(models.Model):
    _inherit = "edusaas.teacher"

    def action_generate_briefing(self):
        self.ensure_one()
        rec = self.env["edusaas.briefing"].generate_for(self)
        return {
            "type": "ir.actions.act_window",
            "res_model": "edusaas.briefing",
            "res_id": rec.id,
            "view_mode": "form",
        }
