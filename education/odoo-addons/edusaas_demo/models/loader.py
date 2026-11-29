from odoo import _, fields, models
from odoo.exceptions import UserError

from ..seed import run


class EdusaasDemoLoader(models.TransientModel):
    _name = "edusaas.demo.loader"
    _description = "تحميل البيانات التجريبية"

    note = fields.Text(
        readonly=True,
        default="ينشئ 3 سناتر و6 معلمين و20 طالبًا ومجموعات وامتحانات وحضور ومدفوعات بصور تجريبية. "
        "قد يستغرق دقيقة أو اثنتين، فانتظر حتى تظهر الرسالة. يعمل مرة واحدة فقط.",
    )

    def action_load(self):
        if not (self.env.is_superuser() or self.env.user.has_group("edusaas.group_edusaas_manager") or self.env.user.has_group("base.group_system")):
            raise UserError(_("هذا الإجراء لمدير المنصة فقط."))
        if self.env["edusaas.center"].sudo().search_count([("email", "like", "%@demo.edusaas")]):
            raise UserError(_("البيانات التجريبية محمّلة بالفعل."))
        run(self.sudo().env)
        return {
            "type": "ir.actions.client", "tag": "display_notification",
            "params": {"title": _("تم ✅"), "message": _("تم تحميل البيانات التجريبية. افتح /edu لرؤية الموقع."),
                       "type": "success", "sticky": False},
        }
