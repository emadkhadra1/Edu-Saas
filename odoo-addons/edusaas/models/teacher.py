from odoo import api, fields, models


class EdusaasTeacher(models.Model):
    _name = "edusaas.teacher"
    _description = "مدرّس"
    _inherit = ["mail.thread"]
    _order = "name"

    name = fields.Char(string="الاسم", required=True, tracking=True)
    name_ar = fields.Char(string="الاسم بالعربي")
    email = fields.Char(string="البريد الإلكتروني", required=True)
    phone = fields.Char(string="رقم الهاتف")
    subject = fields.Char(string="المادة", required=True)
    subject_ar = fields.Char(string="المادة بالعربي")
    plan = fields.Selection(
        [
            ("free", "مجاني"),
            ("basic", "أساسي"),
            ("pro", "احترافي"),
            ("white_label", "علامة خاصة"),
        ],
        string="الباقة",
        default="free",
        tracking=True,
    )
    status = fields.Selection(
        [
            ("active", "نشط"),
            ("inactive", "غير نشط"),
            ("pending", "قيد المراجعة"),
        ],
        string="الحالة",
        default="pending",
        tracking=True,
    )
    rating = fields.Float(string="التقييم")
    monthly_earnings = fields.Float(string="الأرباح الشهرية (ج.م)")
    bio = fields.Text(string="نبذة")
    bio_ar = fields.Text(string="نبذة بالعربي")
    city = fields.Char(string="المدينة")
    avatar = fields.Image(string="الصورة الشخصية")
    cover_image = fields.Image(string="صورة الغلاف")
    joined_at = fields.Date(string="تاريخ الانضمام", default=fields.Date.context_today)

    center_id = fields.Many2one(
        "edusaas.center", string="السنتر", ondelete="set null"
    )
    group_ids = fields.One2many("edusaas.group", "teacher_id", string="المجموعات")
    student_ids = fields.One2many("edusaas.student", "teacher_id", string="الطلاب")
    students_count = fields.Integer(
        string="عدد الطلاب", compute="_compute_students_count", store=True
    )

    @api.depends("student_ids")
    def _compute_students_count(self):
        for rec in self:
            rec.students_count = len(rec.student_ids)
