from datetime import timedelta

from odoo import _, api, fields, models
from odoo.exceptions import UserError


PAYMENT_METHODS = [
    ("card", "فيزا / بطاقة"),
    ("vodafone_cash", "محفظة إلكترونية (فودافون كاش وغيرها)"),
    ("instapay", "إنستاباي (تحويل)"),
    ("fawry", "فوري"),
    ("meeza", "ميزة"),
    ("cash", "نقدًا (كاش بالسنتر)"),
]

# online  = تتأكد تلقائيًا من البوابة (أو يدويًا كحل بديل)
# transfer = تحويل يدوي يحتاج مراجعة إيصال
# cash    = تحصيل نقدي بإيصال وتقفيل وردية
COLLECTION_MODES = {
    "card": "online",
    "vodafone_cash": "online",
    "fawry": "online",
    "meeza": "online",
    "instapay": "transfer",
    "cash": "cash",
}

# حقول لا يجوز تعديلها بعد تقفيل الوردية النقدية
LOCKED_AFTER_CLOSING = {
    "amount", "method", "status", "student_id", "group_id", "closing_id",
}


class EdusaasPayment(models.Model):
    _name = "edusaas.payment"
    _description = "عملية دفع"
    _inherit = ["mail.thread"]
    _order = "create_date desc"
    _rec_name = "reference"

    reference = fields.Char(
        string="رقم العملية",
        required=True,
        copy=False,
        readonly=True,
        default=lambda self: self.env["ir.sequence"].next_by_code(
            "edusaas.payment"
        )
        or "/",
    )
    student_id = fields.Many2one(
        "edusaas.student", string="الطالب", required=True, ondelete="cascade"
    )
    group_id = fields.Many2one(
        "edusaas.group", string="المجموعة", required=True, ondelete="cascade"
    )
    teacher_id = fields.Many2one(
        "edusaas.teacher",
        string="المدرّس",
        related="group_id.teacher_id",
        store=True,
        readonly=True,
    )
    center_id = fields.Many2one(
        "edusaas.center",
        string="السنتر",
        related="group_id.teacher_id.center_id",
        store=True,
        readonly=True,
    )
    beneficiary_type = fields.Selection(
        [
            ("teacher", "المدرّس"),
            ("center", "السنتر"),
        ],
        string="المستفيد",
        compute="_compute_beneficiary_type",
        store=True,
        readonly=False,
    )
    amount = fields.Float(string="المبلغ (ج.م)", required=True)
    currency_label = fields.Char(string="العملة", default="EGP")
    commission_rate = fields.Float(
        string="نسبة عمولة المنصّة (%)",
        compute="_compute_commission_rate",
        store=True,
        readonly=False,
    )
    commission = fields.Float(
        string="عمولة المنصّة (ج.م)", compute="_compute_amounts", store=True
    )
    net_amount = fields.Float(
        string="صافي المستحق (ج.م)", compute="_compute_amounts", store=True
    )
    method = fields.Selection(
        PAYMENT_METHODS, string="طريقة الدفع", default="card", required=True
    )
    status = fields.Selection(
        [
            ("pending", "قيد الانتظار"),
            ("paid", "مدفوع"),
            ("overdue", "متأخر"),
        ],
        string="الحالة",
        default="pending",
        required=True,
        tracking=True,
    )
    month = fields.Char(string="الشهر")
    paid_at = fields.Datetime(string="تاريخ الدفع", readonly=True)
    payout_id = fields.Many2one(
        "edusaas.payout", string="قيد المستحقات", readonly=True, copy=False
    )
    collection_mode = fields.Selection(
        [
            ("online", "أونلاين"),
            ("transfer", "تحويل يدوي"),
            ("cash", "نقدي"),
        ],
        string="نوع التحصيل",
        compute="_compute_collection_mode",
        store=True,
    )

    # --- تحصيل نقدي ---
    receipt_number = fields.Char(string="رقم الإيصال", readonly=True, copy=False)
    received_by = fields.Many2one(
        "res.users", string="استلمه", readonly=True, copy=False
    )
    closing_id = fields.Many2one(
        "edusaas.cash.closing",
        string="تقفيل الوردية",
        readonly=True,
        copy=False,
        index=True,
    )

    # --- إنستاباي / تحويل يدوي ---
    transfer_reference = fields.Char(string="رقم مرجع التحويل", copy=False)
    transfer_proof = fields.Binary(
        string="صورة إيصال التحويل", attachment=True, copy=False
    )
    verify_state = fields.Selection(
        [
            ("not_needed", "لا يحتاج"),
            ("to_verify", "بانتظار المراجعة"),
            ("verified", "تمت المراجعة"),
            ("rejected", "مرفوض"),
        ],
        string="مراجعة التحويل",
        default="not_needed",
        copy=False,
        tracking=True,
    )
    verified_by = fields.Many2one(
        "res.users", string="راجعه", readonly=True, copy=False
    )
    reject_reason = fields.Char(string="سبب الرفض", copy=False)

    # --- جاهز لربط بوابة دفع (Paymob / Kashier / Fawry ...) ---
    gateway = fields.Char(string="البوابة", readonly=True, copy=False)
    gateway_ref = fields.Char(
        string="مرجع البوابة", readonly=True, copy=False, index=True
    )
    gateway_payload = fields.Text(string="رد البوابة", readonly=True, copy=False)

    @api.depends("method")
    def _compute_collection_mode(self):
        for rec in self:
            rec.collection_mode = COLLECTION_MODES.get(rec.method, "online")

    @api.onchange("method")
    def _onchange_method(self):
        for rec in self:
            if rec.method == "instapay" and rec.verify_state == "not_needed":
                rec.verify_state = "to_verify"
            elif rec.method != "instapay":
                rec.verify_state = "not_needed"

    @api.model_create_multi
    def create(self, vals_list):
        for vals in vals_list:
            if vals.get("method") == "instapay" and not vals.get("verify_state"):
                vals["verify_state"] = "to_verify"
        return super().create(vals_list)

    def write(self, vals):
        if LOCKED_AFTER_CLOSING & set(vals):
            locked = self.filtered(lambda r: r.closing_id.state == "closed")
            if locked:
                raise UserError(
                    _("لا يمكن تعديل عملية دفع نقدية بعد تقفيل الوردية: %s")
                    % ", ".join(locked.mapped("reference"))
                )
        if vals.get("method") == "instapay" and "verify_state" not in vals:
            switching = self.filtered(
                lambda r: r.method != "instapay" and r.status != "paid"
            )
            res = super().write(vals)
            switching.write({"verify_state": "to_verify"})
            return res
        return super().write(vals)

    @api.depends("center_id")
    def _compute_beneficiary_type(self):
        for rec in self:
            rec.beneficiary_type = "center" if rec.center_id else "teacher"

    @api.depends("beneficiary_type", "teacher_id", "center_id")
    def _compute_commission_rate(self):
        for rec in self:
            if rec.beneficiary_type == "center" and rec.center_id:
                rec.commission_rate = rec.center_id.commission_rate
            elif rec.teacher_id:
                rec.commission_rate = rec.teacher_id.commission_rate
            else:
                rec.commission_rate = 0.0

    @api.depends("amount", "commission_rate")
    def _compute_amounts(self):
        for rec in self:
            rec.commission = rec.amount * (rec.commission_rate / 100.0)
            rec.net_amount = rec.amount - rec.commission

    @api.onchange("group_id")
    def _onchange_group_id(self):
        for rec in self:
            if rec.group_id and not rec.amount:
                rec.amount = rec.group_id.price

    def action_mark_paid(self):
        for rec in self:
            if rec.status == "paid":
                continue
            if rec.method == "instapay" and rec.verify_state != "verified":
                raise UserError(
                    _("تحويل إنستاباي يجب مراجعته أولًا (زر «تأكيد استلام التحويل»).")
                )
            vals = {"status": "paid", "paid_at": fields.Datetime.now()}
            if rec.method == "cash":
                vals.update(rec._cash_receipt_vals())
            rec.write(vals)
            rec._ensure_payout()

    def _cash_receipt_vals(self):
        self.ensure_one()
        return {
            "received_by": self.env.user.id,
            "receipt_number": self.receipt_number
            or self.env["ir.sequence"].next_by_code("edusaas.payment.receipt")
            or "/",
        }

    def action_collect_cash(self):
        """تحصيل نقدي: يسجّل المستلم ورقم الإيصال ويؤكد الدفع."""
        for rec in self:
            if rec.method != "cash":
                raise UserError(_("هذا الزر للتحصيل النقدي فقط."))
        return self.action_mark_paid()

    def action_verify_transfer(self):
        """تأكيد استلام تحويل إنستاباي بعد مطابقة الإيصال مع الحساب."""
        for rec in self:
            if rec.method != "instapay":
                raise UserError(_("هذا الزر لتحويلات إنستاباي فقط."))
            if not rec.transfer_reference and not rec.transfer_proof:
                raise UserError(
                    _("أضف رقم مرجع التحويل أو صورة الإيصال قبل التأكيد.")
                )
            rec.write(
                {"verify_state": "verified", "verified_by": self.env.user.id}
            )
        return self.action_mark_paid()

    def action_reject_transfer(self):
        for rec in self:
            if rec.status == "paid":
                raise UserError(_("لا يمكن رفض عملية مدفوعة بالفعل."))
            rec.write({"verify_state": "rejected", "verified_by": self.env.user.id})

    def action_reset_transfer(self):
        self.write({"verify_state": "to_verify", "reject_reason": False})

    def action_gateway_confirmed(self, gateway, gateway_ref, payload=None):
        """نقطة الدخول الوحيدة لتأكيد الدفع القادم من بوابة دفع.

        يجب استدعاؤها فقط بعد التحقق من توقيع (HMAC) رد البوابة.
        آمنة ضد التكرار: لو وصل نفس الرد مرتين لا يتكرر القيد.
        """
        self.ensure_one()
        if self.status == "paid":
            return True
        self.write(
            {
                "gateway": gateway,
                "gateway_ref": gateway_ref,
                "gateway_payload": payload or False,
            }
        )
        self.action_mark_paid()
        return True

    def _ensure_payout(self):
        self.ensure_one()
        existing = self.payout_id or self.env["edusaas.payout"].search(
            [("payment_id", "=", self.id)], limit=1
        )
        if existing:
            if self.payout_id.id != existing.id:
                self.payout_id = existing.id
            return existing
        payout = self.env["edusaas.payout"].create(
            {
                "payment_id": self.id,
                "teacher_id": self.teacher_id.id,
                "center_id": self.center_id.id if self.center_id else False,
                "beneficiary_type": self.beneficiary_type,
                "student_id": self.student_id.id,
                "group_id": self.group_id.id,
                "gross_amount": self.amount,
                "commission": self.commission,
                "net_amount": self.net_amount,
                "currency_label": self.currency_label,
            }
        )
        self.payout_id = payout.id
        return payout

    @api.model
    def _cron_mark_overdue(self):
        """يحوّل المدفوعات المعلّقة المتأخرة إلى «متأخر» (المهلة بالأيام من إعداد النظام)."""
        days = int(
            self.env["ir.config_parameter"]
            .sudo()
            .get_param("edusaas_payments.overdue_days", "10")
        )
        limit = fields.Datetime.now() - timedelta(days=days)
        late = self.search(
            [
                ("status", "=", "pending"),
                ("create_date", "<", limit),
                ("verify_state", "!=", "to_verify"),
            ]
        )
        late.write({"status": "overdue"})
        return len(late)
