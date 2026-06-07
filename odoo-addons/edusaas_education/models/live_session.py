from odoo import fields, models


class EdusaasLiveSession(models.Model):
    _name = "edusaas.live.session"
    _description = "حصة مباشرة"
    _inherit = ["mail.thread"]
    _order = "scheduled_at desc"

    name = fields.Char(string="العنوان", required=True, tracking=True)
    title_ar = fields.Char(string="العنوان بالعربي")
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", required=True, ondelete="cascade"
    )
    group_id = fields.Many2one(
        "edusaas.group", string="المجموعة", ondelete="set null"
    )
    subject = fields.Char(string="المادة", required=True)
    status = fields.Selection(
        [
            ("scheduled", "مجدولة"),
            ("live", "جارية الآن"),
            ("ended", "انتهت"),
        ],
        string="الحالة",
        default="scheduled",
        tracking=True,
    )
    scheduled_at = fields.Datetime(string="الموعد", required=True)
    duration = fields.Integer(string="المدة (دقيقة)")
    attendees_count = fields.Integer(string="عدد الحاضرين")
    max_attendees = fields.Integer(string="أقصى عدد للحاضرين")
    platform = fields.Selection(
        [
            ("zoom", "Zoom"),
            ("meet", "Google Meet"),
            ("built_in", "مدمجة"),
        ],
        string="المنصة",
        default="built_in",
    )
    meeting_url = fields.Char(string="رابط الحصة")
    recording_url = fields.Char(string="رابط التسجيل")
