from urllib.parse import quote

from odoo import _, api, fields, models
from odoo.exceptions import UserError


class EdusaasLiveInvite(models.Model):
    _name = "edusaas.live.invite"
    _description = "دعوة طالب لحصة أونلاين"
    _order = "id"

    session_id = fields.Many2one("edusaas.live.session", required=True, ondelete="cascade", index=True)
    student_id = fields.Many2one("edusaas.student", string="الطالب", required=True, ondelete="cascade")
    join_url = fields.Char(string="رابط الطالب", compute="_compute_join_url")
    sent = fields.Boolean(string="تم الإرسال", default=False)

    _uniq_session_student = models.Constraint(
        "unique(session_id, student_id)", "الطالب مدعو بالفعل لهذه الحصة."
    )

    @api.depends("session_id", "student_id", "student_id.live_token")
    def _compute_join_url(self):
        base = self.env["ir.config_parameter"].sudo().get_param("web.base.url", "")
        for rec in self:
            rec.student_id._assign_live_tokens()
            rec.join_url = "%s/edusaas/live/%s/join/%s" % (
                base.rstrip("/"), rec.session_id.id, rec.student_id.sudo().live_token
            ) if rec.student_id.sudo().live_token else False

    def action_whatsapp(self):
        """يفتح واتساب برسالة جاهزة لولي الأمر؛ الإرسال بيد المعلم."""
        self.ensure_one()
        s = self.student_id
        phone = "".join(c for c in (s.parent_phone or "") if c.isdigit())
        if not phone:
            raise UserError(_("لا يوجد رقم هاتف لولي الأمر."))
        if phone.startswith("0"):
            phone = "20" + phone[1:]
        sess = self.session_id
        when = fields.Datetime.context_timestamp(self, sess.scheduled_at).strftime("%Y-%m-%d %H:%M")
        text = "رابط دخول %s حصة «%s» بتاريخ %s (خاص بالطالب، لا يُشارَك):\n%s" % (
            s.name_ar or s.name, sess.name, when, self.join_url
        )
        self.sent = True
        return {
            "type": "ir.actions.act_url",
            "url": "https://wa.me/%s?text=%s" % (phone, quote(text)),
            "target": "new",
        }
