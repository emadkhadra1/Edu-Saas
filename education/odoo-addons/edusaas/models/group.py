from odoo import api, fields, models


class EdusaasGroup(models.Model):
    _name = "edusaas.group"
    _description = "مجموعة دراسية"
    _order = "create_date desc"

    name = fields.Char(string="اسم المجموعة", required=True)
    name_ar = fields.Char(string="الاسم بالعربي")
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", required=True, ondelete="cascade"
    )
    subject = fields.Char(string="المادة", required=True)
    grade = fields.Char(string="الصف الدراسي", required=True)
    grade_ar = fields.Char(string="الصف بالعربي")
    description = fields.Text(string="الوصف")
    price = fields.Float(string="السعر (ج.م)", required=True)
    currency_label = fields.Char(string="العملة", default="EGP")
    schedule = fields.Char(string="المواعيد")
    status = fields.Selection(
        [
            ("active", "نشطة"),
            ("inactive", "غير نشطة"),
        ],
        string="الحالة",
        default="active",
    )
    thumbnail = fields.Image(string="الصورة")

    enrollment_ids = fields.One2many(
        "edusaas.enrollment", "group_id", string="الطلاب المشتركون"
    )
    students_count = fields.Integer(
        string="عدد الطلاب", compute="_compute_students_count", store=True
    )

    @api.depends("enrollment_ids", "enrollment_ids.status")
    def _compute_students_count(self):
        for rec in self:
            rec.students_count = len(
                rec.enrollment_ids.filtered(lambda e: e.status == "active")
            )
