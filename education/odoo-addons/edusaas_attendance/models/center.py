from odoo import fields, models


class EdusaasCenter(models.Model):
    _inherit = "edusaas.center"

    block_unpaid_entry = fields.Boolean(
        string="منع دخول المتأخرين في السداد",
        help="عند التفعيل، يُرفض دخول الطالب الذي لديه مدفوعات متأخرة "
        "(يتطلب تثبيت وحدة المدفوعات).",
    )
