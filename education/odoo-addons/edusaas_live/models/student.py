import secrets

from odoo import api, fields, models


class EdusaasStudent(models.Model):
    _inherit = "edusaas.student"

    live_token = fields.Char(string="مفتاح دخول الحصص", copy=False, index=True, readonly=True, groups="edusaas.group_edusaas_user")

    def _assign_live_tokens(self):
        for rec in self.filtered(lambda r: not r.live_token):
            rec.sudo().live_token = secrets.token_urlsafe(18)

    @api.model_create_multi
    def create(self, vals_list):
        records = super().create(vals_list)
        records._assign_live_tokens()
        return records

    def action_reset_live_token(self):
        """يلغي الرابط القديم (لو تسرّب) ويولّد رابطًا جديدًا."""
        for rec in self:
            rec.live_token = secrets.token_urlsafe(18)
