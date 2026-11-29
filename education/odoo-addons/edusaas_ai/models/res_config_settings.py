from odoo import fields, models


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
