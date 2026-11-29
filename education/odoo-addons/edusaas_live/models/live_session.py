import secrets
from datetime import timedelta
from urllib.parse import quote

from odoo import _, api, fields, models
from odoo.exceptions import UserError

EARLY_MINUTES = 15
LATE_MINUTES = 30


class EdusaasLiveSession(models.Model):
    _inherit = "edusaas.live.session"

    platform = fields.Selection(
        selection_add=[("jitsi", "Jitsi Meet"), ("bbb", "BigBlueButton")],
        ondelete={"jitsi": "set default", "bbb": "set default"},
    )
    room_code = fields.Char(string="اسم الغرفة", copy=False, readonly=True)
    invite_ids = fields.One2many("edusaas.live.invite", "session_id", string="دعوات الطلاب")
    live_attendance_ids = fields.One2many("edusaas.live.attendance", "session_id", string="الحضور")
    live_attendance_count = fields.Integer(compute="_compute_live_attendance_count")

    @api.depends("live_attendance_ids.state", "live_attendance_ids.student_id")
    def _compute_live_attendance_count(self):
        for rec in self:
            rec.live_attendance_count = len(
                rec.live_attendance_ids.filtered(lambda a: a.state == "allowed").mapped("student_id")
            )

    @api.model_create_multi
    def create(self, vals_list):
        for vals in vals_list:
            vals.setdefault("room_code", "edusaas-" + secrets.token_hex(8))
        return super().create(vals_list)

    # ------------------------------------------------------------------
    def _meeting_destination(self, student=None, teacher=False):
        """العنوان الذي يُحوَّل إليه الداخل. نقطة التوسعة لـ BigBlueButton لاحقًا.

        لـ BBB: هنا تُستدعى واجهة join الخاصة به (مع checksum) وتُرجع رابط دخول
        شخصي مؤقت بدل رابط الغرفة العام.
        """
        self.ensure_one()
        if self.platform == "jitsi":
            return "https://meet.jit.si/%s" % quote(self.room_code or "")
        return self.meeting_url or False

    def _entry_window(self):
        self.ensure_one()
        start = self.scheduled_at - timedelta(minutes=EARLY_MINUTES)
        end = self.scheduled_at + timedelta(minutes=(self.duration or 60) + LATE_MINUTES)
        return start, end

    # ------------------------------------------------------------------
    def action_start(self):
        for rec in self:
            if rec.status == "ended":
                raise UserError(_("هذه الحصة انتهت."))
            rec.status = "live"

    def action_end(self):
        self.write({"status": "ended"})

    def action_open_teacher_room(self):
        self.ensure_one()
        url = self._meeting_destination(teacher=True)
        if not url:
            raise UserError(_("لم يتم ضبط رابط الحصة بعد."))
        self.action_start()
        return {"type": "ir.actions.act_url", "url": url, "target": "new"}

    def action_prepare_invites(self):
        """ينشئ دعوة لكل طالب مشترك نشط في مجموعة الحصة."""
        self.ensure_one()
        if not self.group_id:
            raise UserError(_("اختر مجموعة للحصة أولًا."))
        enrollments = self.env["edusaas.enrollment"].search(
            [("group_id", "=", self.group_id.id), ("status", "=", "active")]
        )
        existing = self.invite_ids.mapped("student_id")
        vals = [
            {"session_id": self.id, "student_id": s.id}
            for s in enrollments.mapped("student_id") - existing
        ]
        if vals:
            self.env["edusaas.live.invite"].create(vals)
        return True

    def action_view_live_attendance(self):
        self.ensure_one()
        return {
            "type": "ir.actions.act_window",
            "name": _("حضور الحصة"),
            "res_model": "edusaas.live.attendance",
            "view_mode": "list",
            "domain": [("session_id", "=", self.id)],
        }
