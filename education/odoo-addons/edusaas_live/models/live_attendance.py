from odoo import fields, models


class EdusaasLiveAttendance(models.Model):
    _name = "edusaas.live.attendance"
    _description = "حضور حصة أونلاين"
    _order = "joined_at desc, id desc"

    session_id = fields.Many2one("edusaas.live.session", required=True, ondelete="cascade", index=True)
    student_id = fields.Many2one("edusaas.student", string="الطالب", required=True, ondelete="cascade")
    joined_at = fields.Datetime(string="وقت الدخول", default=fields.Datetime.now)
    state = fields.Selection([("allowed", "دخل"), ("blocked", "مرفوض")], default="allowed", required=True)
    reason = fields.Char(string="السبب")
