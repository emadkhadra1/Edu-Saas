from odoo import fields, models


class EdusaasAssignment(models.Model):
    _name = "edusaas.assignment"
    _description = "واجب"
    _inherit = ["mail.thread"]
    _order = "due_date desc"

    name = fields.Char(string="العنوان", required=True, tracking=True)
    title_ar = fields.Char(string="العنوان بالعربي")
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", required=True, ondelete="cascade"
    )
    group_id = fields.Many2one(
        "edusaas.group", string="المجموعة", ondelete="set null"
    )
    subject = fields.Char(string="المادة", required=True)
    description = fields.Text(string="الوصف")
    due_date = fields.Date(string="تاريخ التسليم", required=True)
    status = fields.Selection(
        [
            ("active", "نشط"),
            ("closed", "مغلق"),
            ("graded", "تم التصحيح"),
        ],
        string="الحالة",
        default="active",
        tracking=True,
    )
    submissions_count = fields.Integer(string="عدد التسليمات")
    max_score = fields.Integer(string="الدرجة العظمى")
    total_students = fields.Integer(
        string="إجمالي الطلاب",
        related="group_id.students_count",
        readonly=True,
    )
