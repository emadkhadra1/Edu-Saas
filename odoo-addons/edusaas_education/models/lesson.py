from odoo import fields, models


class EdusaasLesson(models.Model):
    _name = "edusaas.lesson"
    _description = "درس"
    _inherit = ["mail.thread"]
    _order = "create_date desc"

    name = fields.Char(string="العنوان", required=True, tracking=True)
    title_ar = fields.Char(string="العنوان بالعربي")
    subject = fields.Char(string="المادة", required=True)
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", required=True, ondelete="cascade"
    )
    group_id = fields.Many2one(
        "edusaas.group", string="المجموعة", ondelete="set null"
    )
    lesson_type = fields.Selection(
        [
            ("video", "فيديو"),
            ("live", "مباشر"),
            ("document", "مستند"),
        ],
        string="النوع",
        default="video",
        required=True,
    )
    duration = fields.Integer(string="المدة (دقيقة)")
    description = fields.Text(string="الوصف")
    status = fields.Selection(
        [
            ("draft", "مسودة"),
            ("published", "منشور"),
            ("archived", "مؤرشف"),
        ],
        string="الحالة",
        default="draft",
        tracking=True,
    )
    thumbnail = fields.Image(string="الصورة")
    views_count = fields.Integer(string="عدد المشاهدات")
    students_count = fields.Integer(
        string="عدد الطلاب",
        related="group_id.students_count",
        readonly=True,
    )
