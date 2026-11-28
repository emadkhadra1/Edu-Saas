import base64

from odoo import _, fields, models
from odoo.exceptions import UserError

MAX_IMAGE_BYTES = 5 * 1024 * 1024


def _detect_media_type(raw):
    if raw.startswith(b"\x89PNG"):
        return "image/png"
    if raw.startswith(b"\xff\xd8"):
        return "image/jpeg"
    if raw.startswith(b"GIF8"):
        return "image/gif"
    if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return "image/webp"
    return None


class EdusaasPayment(models.Model):
    _inherit = "edusaas.payment"

    ai_amount = fields.Float(string="المبلغ المقروء (ج.م)", readonly=True, copy=False)
    ai_reference = fields.Char(string="المرجع المقروء", readonly=True, copy=False)
    ai_note = fields.Text(string="ملاحظات القراءة الآلية", readonly=True, copy=False)

    def action_ai_read_receipt(self):
        """يقرأ صورة الإيصال ويقارنها بالمطلوب. للمراجعة فقط ولا يؤكد الدفع."""
        self.ensure_one()
        if self.method != "instapay":
            raise UserError(_("قراءة الإيصال لتحويلات إنستاباي فقط."))
        if not self.transfer_proof:
            raise UserError(_("ارفع صورة إيصال التحويل أولًا."))
        b64 = self.transfer_proof
        if isinstance(b64, bytes):
            b64 = b64.decode()
        raw = base64.b64decode(b64)
        media_type = _detect_media_type(raw)
        if not media_type:
            raise UserError(_("الصورة يجب أن تكون PNG أو JPG أو WEBP."))
        if len(raw) > MAX_IMAGE_BYTES:
            raise UserError(_("حجم الصورة أكبر من 5 ميجابايت."))

        system = (
            "تقرأ صور إيصالات التحويل البنكي المصرية (إنستاباي وغيرها). "
            "استخرج المعلومات الظاهرة في الصورة فقط ولا تخمّن أي قيمة غير واضحة (اجعلها null)."
        )
        user = (
            'أرجع JSON بالشكل: {"is_receipt": true/false, "amount": رقم أو null, '
            '"reference": نص أو null, "date": نص أو null, "sender": نص أو null}. '
            "المبلغ بالجنيه المصري كرقم فقط."
        )
        data = self.env["edusaas.ai.service"].complete_json(
            "receipt",
            system,
            user,
            tier="fast",
            max_tokens=400,
            center=self.center_id,
            images=[{"media_type": media_type, "data": b64}],
        )

        notes = []
        if not data.get("is_receipt"):
            notes.append(_("⚠️ الصورة لا تبدو إيصال تحويل."))
        amount = data.get("amount")
        try:
            amount = float(amount) if amount is not None else 0.0
        except (TypeError, ValueError):
            amount = 0.0
        if amount:
            if abs(amount - self.amount) < 0.01:
                notes.append(_("✅ المبلغ في الإيصال يطابق المطلوب (%s ج.م).") % amount)
            else:
                notes.append(
                    _("⚠️ المبلغ في الإيصال %(read)s ج.م والمطلوب %(need)s ج.م.")
                    % {"read": amount, "need": self.amount}
                )
        else:
            notes.append(_("لم يتضح المبلغ في الصورة."))

        reference = (data.get("reference") or "").strip()
        if reference:
            dup = self.search_count(
                [
                    ("id", "!=", self.id),
                    "|",
                    ("transfer_reference", "=", reference),
                    ("ai_reference", "=", reference),
                ]
            )
            if dup:
                notes.append(_("🚩 نفس المرجع مستخدم في %s عملية أخرى — احتمال إيصال مكرر.") % dup)
            if not self.transfer_reference:
                self.transfer_reference = reference
        if data.get("date"):
            notes.append(_("تاريخ الإيصال: %s") % data["date"])
        notes.append(_("قراءة آلية — راجعها بنفسك قبل تأكيد الاستلام من حسابك."))

        self.write(
            {
                "ai_amount": amount,
                "ai_reference": reference,
                "ai_note": "\n".join(notes),
            }
        )
        return True
