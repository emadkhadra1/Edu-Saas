from odoo import api, fields, models


class EdusaasEnrollment(models.Model):
    _name = "edusaas.enrollment"
    _description = "اشتراك طالب في مجموعة"
    _order = "enrolled_at desc"
    _rec_name = "display_name"

    display_name = fields.Char(
        string="المرجع", compute="_compute_display_name", store=True
    )
    student_id = fields.Many2one(
        "edusaas.student", string="الطالب", required=True, ondelete="cascade"
    )
    group_id = fields.Many2one(
        "edusaas.group", string="المجموعة", required=True, ondelete="cascade"
    )
    teacher_id = fields.Many2one(
        "edusaas.teacher",
        string="المدرّس",
        related="group_id.teacher_id",
        store=True,
        readonly=True,
    )
    subject = fields.Char(
        string="المادة", related="group_id.subject", store=True, readonly=True
    )
    status = fields.Selection(
        [
            ("active", "نشط"),
            ("cancelled", "ملغى"),
        ],
        string="الحالة",
        default="active",
    )
    enrolled_at = fields.Date(
        string="تاريخ الاشتراك", default=fields.Date.context_today
    )

    _sql_constraints = [
        (
            "uniq_student_group",
            "unique(student_id, group_id)",
            "الطالب مشترك بالفعل في هذه المجموعة.",
        ),
    ]

    @api.depends("student_id", "group_id")
    def _compute_display_name(self):
        for rec in self:
            student = rec.student_id.name or ""
            group = rec.group_id.name or ""
            rec.display_name = ("%s - %s" % (student, group)).strip(" -")
