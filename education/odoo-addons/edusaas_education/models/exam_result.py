from odoo import api, fields, models


class EdusaasExamResult(models.Model):
    _name = "edusaas.exam.result"
    _description = "نتيجة امتحان"
    _order = "submitted_at desc"
    _rec_name = "display_name"

    display_name = fields.Char(
        string="المرجع", compute="_compute_display_name", store=True
    )
    exam_id = fields.Many2one(
        "edusaas.exam", string="الامتحان", required=True, ondelete="cascade"
    )
    student_id = fields.Many2one(
        "edusaas.student", string="الطالب", required=True, ondelete="cascade"
    )
    score = fields.Float(string="الدرجة")
    total_marks = fields.Integer(
        string="الدرجة الكلية",
        related="exam_id.total_marks",
        store=True,
        readonly=True,
    )
    grade = fields.Char(string="التقدير")
    submitted_at = fields.Datetime(
        string="تاريخ التسليم", default=fields.Datetime.now
    )
    time_taken = fields.Integer(string="الوقت المستغرق (دقيقة)")

    _sql_constraints = [
        (
            "uniq_exam_student",
            "unique(exam_id, student_id)",
            "للطالب نتيجة واحدة فقط في كل امتحان.",
        ),
    ]

    @api.depends("exam_id", "exam_id.name", "student_id", "student_id.name")
    def _compute_display_name(self):
        for rec in self:
            exam = rec.exam_id.name or ""
            student = rec.student_id.name or ""
            rec.display_name = ("%s - %s" % (student, exam)).strip(" -")
