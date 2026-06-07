from odoo import api, fields, models


PAYMENT_METHODS = [
    ("card", "فيزا / بطاقة"),
    ("vodafone_cash", "فودافون كاش"),
    ("fawry", "فوري"),
    ("meeza", "ميزة"),
]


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
            rec.write(
                {
                    "status": "paid",
                    "paid_at": fields.Datetime.now(),
                }
            )
            rec._ensure_payout()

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
