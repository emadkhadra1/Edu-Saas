from odoo import api, fields, models


class EdusaasCenter(models.Model):
    _name = "edusaas.center"
    _description = "سنتر تعليمي"
    _inherit = ["mail.thread"]
    _order = "name"

    name = fields.Char(string="الاسم", required=True, tracking=True)
    name_ar = fields.Char(string="الاسم بالعربي")
    email = fields.Char(string="البريد الإلكتروني")
    phone = fields.Char(string="رقم الهاتف")
    city = fields.Char(string="المدينة")
    city_ar = fields.Char(string="المدينة بالعربي")
    plan = fields.Selection(
        [
            ("starter", "مبتدئ"),
            ("professional", "احترافي"),
            ("enterprise", "مؤسسي"),
        ],
        string="الباقة",
        default="starter",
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
    branches_count = fields.Integer(string="عدد الفروع", default=1)
    monthly_revenue = fields.Float(string="الإيراد الشهري (ج.م)")
    description = fields.Text(string="الوصف")
    logo = fields.Image(string="الشعار")
    joined_at = fields.Date(string="تاريخ الانضمام", default=fields.Date.context_today)

    teacher_ids = fields.One2many("edusaas.teacher", "center_id", string="المدرّسون")
    student_ids = fields.One2many("edusaas.student", "center_id", string="الطلاب")
    teachers_count = fields.Integer(
        string="عدد المدرّسين", compute="_compute_counts", store=True
    )
    students_count = fields.Integer(
        string="عدد الطلاب", compute="_compute_counts", store=True
    )

    @api.depends("teacher_ids", "student_ids")
    def _compute_counts(self):
        for rec in self:
            rec.teachers_count = len(rec.teacher_ids)
            rec.students_count = len(rec.student_ids)
