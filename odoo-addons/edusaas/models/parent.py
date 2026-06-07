from odoo import fields, models


class EdusaasParent(models.Model):
    _name = "edusaas.parent"
    _description = "ولي أمر"
    _order = "name"

    name = fields.Char(string="الاسم", required=True)
    name_ar = fields.Char(string="الاسم بالعربي")
    email = fields.Char(string="البريد الإلكتروني")
    phone = fields.Char(string="رقم الهاتف")
    city = fields.Char(string="المدينة")
    avatar = fields.Image(string="الصورة الشخصية")

    child_ids = fields.One2many("edusaas.student", "parent_id", string="الأبناء")
