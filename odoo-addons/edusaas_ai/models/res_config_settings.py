from odoo import fields, models


class ResConfigSettings(models.TransientModel):
    _inherit = "res.config.settings"

    edusaas_ai_api_key = fields.Char(
        string="مفتاح Claude API", config_parameter="edusaas_ai.api_key"
    )
    edusaas_ai_model_fast = fields.Char(
        string="النموذج السريع (مهام بسيطة)",
        config_parameter="edusaas_ai.model_fast",
        default="claude-haiku-5-5",
    )
    edusaas_ai_model_smart = fields.Char(
        string="النموذج الأقوى (توليد الامتحانات)",
        config_parameter="edusaas_ai.model_smart",
        default="claude-sonnet-5-5",
    )
    edusaas_ai_default_monthly_tokens = fields.Integer(
        string="الحد الشهري الافتراضي لكل سنتر (توكن)",
        config_parameter="edusaas_ai.default_monthly_tokens",
        default=500000,
        help="0 = بلا حد. يمكن تخصيص حد مختلف لكل سنتر من بطاقته.",
    )
