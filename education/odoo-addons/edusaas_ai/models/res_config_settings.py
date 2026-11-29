from odoo import _, fields, models
from odoo.exceptions import UserError


class ResConfigSettings(models.TransientModel):
    _inherit = "res.config.settings"

    edusaas_ai_provider = fields.Selection(
        [("anthropic", "Claude (Anthropic)"), ("openai", "ChatGPT (OpenAI)")],
        string="مزوّد الذكاء الاصطناعي",
        config_parameter="edusaas_ai.provider",
        default="anthropic",
    )
    edusaas_ai_api_key = fields.Char(
        string="مفتاح API", config_parameter="edusaas_ai.api_key"
    )
    edusaas_ai_model_fast = fields.Char(
        string="النموذج السريع (مهام بسيطة)",
        config_parameter="edusaas_ai.model_fast",
        help="اتركه فارغًا لاستخدام الافتراضي للمزوّد.",
    )
    edusaas_ai_model_smart = fields.Char(
        string="النموذج الأقوى (توليد الامتحانات)",
        config_parameter="edusaas_ai.model_smart",
        help="اتركه فارغًا لاستخدام الافتراضي للمزوّد.",
    )
    edusaas_ai_default_monthly_tokens = fields.Integer(
        string="الحد الشهري الافتراضي لكل سنتر (توكن)",
        config_parameter="edusaas_ai.default_monthly_tokens",
        default=500000,
        help="0 = بلا حد. يمكن تخصيص حد مختلف لكل سنتر من بطاقته.",
    )

    def action_edusaas_ai_test(self):
        """يحفظ القيم المكتوبة ثم يجرّب اتصالًا حقيقيًا قصيرًا بالمزوّد."""
        self.ensure_one()
        if not self.env.user.has_group("base.group_system"):
            raise UserError(_("هذا الإجراء للمدير فقط."))
        if not (self.edusaas_ai_api_key or "").strip():
            raise UserError(_("اكتب المفتاح أولًا ثم اضغط اختبار."))
        params = self.env["ir.config_parameter"].sudo()
        params.set_param("edusaas_ai.provider", self.edusaas_ai_provider or "anthropic")
        params.set_param("edusaas_ai.api_key", self.edusaas_ai_api_key.strip())
        params.set_param("edusaas_ai.model_fast", self.edusaas_ai_model_fast or "")
        params.set_param("edusaas_ai.model_smart", self.edusaas_ai_model_smart or "")
        try:
            reply = self.env["edusaas.ai.service"].complete(
                "other", "أجب بكلمة واحدة فقط.", "قل: تمام", tier="fast", max_tokens=30
            )
        except UserError as exc:
            return {
                "type": "ir.actions.client", "tag": "display_notification",
                "params": {"title": _("فشل الاختبار ❌"), "message": exc.args[0],
                           "type": "danger", "sticky": True},
            }
        return {
            "type": "ir.actions.client", "tag": "display_notification",
            "params": {"title": _("المفتاح شغّال ✅"),
                       "message": _("رد الذكاء الاصطناعي: %s") % (reply or "—"),
                       "type": "success", "sticky": False},
        }
