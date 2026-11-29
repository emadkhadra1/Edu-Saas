import json
import logging
import re

import requests

from odoo import _, api, fields, models
from odoo.exceptions import UserError

_logger = logging.getLogger(__name__)

API_URL = "https://api.anthropic.com/v1/messages"
API_VERSION = "2023-06-01"
DEFAULT_MODEL_FAST = "claude-haiku-5-5"
DEFAULT_MODEL_SMART = "claude-sonnet-5-5"
OPENAI_URL = "https://api.openai.com/v1/chat/completions"
OPENAI_MODEL_FAST = "gpt-5.6-luna"
OPENAI_MODEL_SMART = "gpt-5.6-sol"
DEFAULT_MONTHLY_TOKENS = 500000
REQUEST_TIMEOUT = 90


class EdusaasAiService(models.AbstractModel):
    """نقطة الاتصال الوحيدة بالذكاء الاصطناعي: كل ميزة تمر من هنا.

    هنا فقط: المفتاح، اختيار النموذج، الحد الشهري، وتسجيل الاستهلاك.
    """

    _name = "edusaas.ai.service"
    _description = "خدمة الذكاء الاصطناعي"

    @api.model
    def _param(self, key, default=""):
        return (
            self.env["ir.config_parameter"].sudo().get_param("edusaas_ai." + key, default)
            or default
        )

    @api.model
    def _month_start(self):
        today = fields.Date.context_today(self)
        return fields.Datetime.to_datetime(today.replace(day=1))

    @api.model
    def _check_quota(self, center):
        if not center:
            return
        limit = center.ai_monthly_token_limit or int(
            self._param("default_monthly_tokens", str(DEFAULT_MONTHLY_TOKENS))
        )
        if limit <= 0:
            return
        if center.ai_tokens_used >= limit:
            raise UserError(
                _(
                    "وصل السنتر «%(center)s» للحد الشهري للذكاء الاصطناعي (%(limit)s وحدة). "
                    "تواصل مع الإدارة لزيادة الحد أو ترقية الباقة."
                )
                % {"center": center.name, "limit": limit}
            )

    @api.model
    def complete(
        self,
        feature,
        system,
        user,
        tier="fast",
        max_tokens=1500,
        center=None,
        images=None,
    ):
        """يرسل طلبًا ويرجع النص. images: قائمة {media_type, data(base64)}."""
        api_key = self._param("api_key")
        if not api_key:
            raise UserError(
                _("لم يتم ضبط مفتاح الذكاء الاصطناعي. من القائمة: الذكاء الاصطناعي ← الإعدادات.")
            )
        provider = self._param("provider", "anthropic")
        if provider == "openai":
            d_fast, d_smart = OPENAI_MODEL_FAST, OPENAI_MODEL_SMART
        else:
            d_fast, d_smart = DEFAULT_MODEL_FAST, DEFAULT_MODEL_SMART
        model = (
            self._param("model_smart", d_smart)
            if tier == "smart"
            else self._param("model_fast", d_fast)
        )
        self._check_quota(center)
        if provider == "openai":
            return self._complete_openai(
                feature, model, api_key, system, user, max_tokens, center, images
            )

        content = [
            {
                "type": "image",
                "source": {
                    "type": "base64",
                    "media_type": img["media_type"],
                    "data": img["data"],
                },
            }
            for img in (images or [])
        ]
        content.append({"type": "text", "text": user})
        payload = {
            "model": model,
            "max_tokens": max_tokens,
            "system": system,
            "messages": [{"role": "user", "content": content}],
        }
        try:
            resp = requests.post(
                API_URL,
                headers={
                    "x-api-key": api_key,
                    "anthropic-version": API_VERSION,
                    "content-type": "application/json",
                },
                json=payload,
                timeout=REQUEST_TIMEOUT,
            )
        except requests.RequestException as exc:
            _logger.warning("AI request failed: %s", exc)
            raise UserError(_("تعذّر الاتصال بخدمة الذكاء الاصطناعي. حاول بعد قليل.")) from exc

        if resp.status_code != 200:
            _logger.warning("AI error %s: %s", resp.status_code, resp.text[:500])
            messages = {
                401: _("مفتاح الذكاء الاصطناعي غير صحيح."),
                429: _("الخدمة مزدحمة حاليًا، حاول بعد دقيقة."),
            }
            raise UserError(
                messages.get(resp.status_code)
                or _("فشل طلب الذكاء الاصطناعي (رمز %s).") % resp.status_code
            )

        data = resp.json()
        text = "".join(
            b.get("text", "") for b in data.get("content", []) if b.get("type") == "text"
        ).strip()
        usage = data.get("usage") or {}
        self.env["edusaas.ai.usage"].sudo().create(
            {
                "feature": feature,
                "model": model,
                "input_tokens": usage.get("input_tokens", 0),
                "output_tokens": usage.get("output_tokens", 0),
                "user_id": self.env.user.id,
                "center_id": center.id if center else False,
            }
        )
        return text

    @api.model
    def _complete_openai(self, feature, model, api_key, system, user, max_tokens, center, images):
        content = [
            {
                "type": "image_url",
                "image_url": {"url": "data:%s;base64,%s" % (img["media_type"], img["data"])},
            }
            for img in (images or [])
        ]
        content.append({"type": "text", "text": user})
        payload = {
            "model": model,
            # نماذج التفكير تستهلك جزءًا من الحد في التفكير الداخلي، فنوسّع الحد
            "max_completion_tokens": max_tokens * 4,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": content},
            ],
        }
        try:
            resp = requests.post(
                OPENAI_URL,
                headers={"Authorization": "Bearer " + api_key, "Content-Type": "application/json"},
                json=payload,
                timeout=REQUEST_TIMEOUT,
            )
        except requests.RequestException as exc:
            _logger.warning("OpenAI request failed: %s", exc)
            raise UserError(_("تعذّر الاتصال بخدمة الذكاء الاصطناعي. حاول بعد قليل.")) from exc
        if resp.status_code != 200:
            _logger.warning("OpenAI error %s: %s", resp.status_code, resp.text[:500])
            messages = {
                401: _("مفتاح الذكاء الاصطناعي غير صحيح."),
                404: _("اسم النموذج غير صحيح. عدّله من الإعدادات."),
                429: _("الرصيد غير كافٍ أو الخدمة مزدحمة. راجع الفواتير في حساب OpenAI."),
            }
            raise UserError(
                messages.get(resp.status_code)
                or _("فشل طلب الذكاء الاصطناعي (رمز %s).") % resp.status_code
            )
        data = resp.json()
        choices = data.get("choices") or [{}]
        text = ((choices[0].get("message") or {}).get("content") or "").strip()
        usage = data.get("usage") or {}
        self.env["edusaas.ai.usage"].sudo().create(
            {
                "feature": feature,
                "model": model,
                "input_tokens": usage.get("prompt_tokens", 0),
                "output_tokens": usage.get("completion_tokens", 0),
                "user_id": self.env.user.id,
                "center_id": center.id if center else False,
            }
        )
        return text

    @api.model
    def complete_json(self, feature, system, user, **kwargs):
        """يطلب JSON فقط ويحلّله؛ يرفع UserError واضحًا لو الرد غير صالح."""
        system = system + "\nأجب بكائن JSON صالح فقط، بدون أي شرح وبدون علامات ```."
        text = self.complete(feature, system, user, **kwargs)
        return self._extract_json(text)

    @api.model
    def _extract_json(self, text):
        cleaned = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.M).strip()
        start, end = cleaned.find("{"), cleaned.rfind("}")
        if start == -1 or end <= start:
            raise UserError(_("لم يرجع الذكاء الاصطناعي نتيجة مفهومة. أعد المحاولة."))
        try:
            return json.loads(cleaned[start : end + 1])
        except ValueError as exc:
            raise UserError(_("رد الذكاء الاصطناعي غير مكتمل. أعد المحاولة.")) from exc
