from odoo import fields, models


class EdusaasStudent(models.Model):
    _name = "edusaas.student"
    _description = "طالب"
    _inherit = ["mail.thread"]
    _order = "name"

    name = fields.Char(string="الاسم", required=True, tracking=True)
    name_ar = fields.Char(string="الاسم بالعربي")
    email = fields.Char(string="البريد الإلكتروني", required=True)
    phone = fields.Char(string="رقم الهاتف")
    grade = fields.Char(string="الصف الدراسي", required=True)
    grade_ar = fields.Char(string="الصف بالعربي")
    status = fields.Selection(
        [
            ("active", "نشط"),
            ("inactive", "غير نشط"),
            ("suspended", "موقوف"),
        ],
        string="الحالة",
        default="active",
        tracking=True,
    )
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", ondelete="set null"
    )
    center_id = fields.Many2one(
        "edusaas.center", string="السنتر", ondelete="set null"
    )
    parent_id = fields.Many2one(
        "edusaas.parent", string="ولي الأمر", ondelete="set null"
    )
    attendance_rate = fields.Float(string="نسبة الحضور (%)")
    avg_score = fields.Float(string="متوسط الدرجات")
    parent_name = fields.Char(string="اسم ولي الأمر")
    parent_phone = fields.Char(string="هاتف ولي الأمر")
    city = fields.Char(string="المدينة")
    avatar = fields.Image(string="الصورة الشخصية")
    joined_at = fields.Date(string="تاريخ الانضمام", default=fields.Date.context_today)

    enrollment_ids = fields.One2many(
        "edusaas.enrollment", "student_id", string="الاشتراكات في المجموعات"
    )
