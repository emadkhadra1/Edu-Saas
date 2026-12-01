from odoo import fields, models


class ResConfigSettings(models.TransientModel):
    _inherit = "res.config.settings"

    edusaas_contact_phone = fields.Char(
        string="رقم واتساب المنصة", config_parameter="edusaas_website.contact_phone",
        help="يظهر زر واتساب في صفحات الموقع. اكتبه بصيغة 01012345678.",
    )
