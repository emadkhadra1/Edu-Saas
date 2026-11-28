from odoo import fields, models


class EdusaasPayout(models.Model):
    _name = "edusaas.payout"
    _description = "قيد مستحقات"
    _inherit = ["mail.thread"]
    _order = "create_date desc"
    _rec_name = "display_name"

    payment_id = fields.Many2one(
        "edusaas.payment", string="عملية الدفع", required=True, ondelete="cascade"
    )
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", required=True, ondelete="cascade"
    )
    center_id = fields.Many2one(
        "edusaas.center", string="السنتر", ondelete="set null"
    )
    beneficiary_type = fields.Selection(
        [
            ("teacher", "المدرّس"),
            ("center", "السنتر"),
        ],
        string="المستفيد",
        default="teacher",
        required=True,
    )
    student_id = fields.Many2one(
        "edusaas.student", string="الطالب", ondelete="set null"
    )
    group_id = fields.Many2one(
        "edusaas.group", string="المجموعة", ondelete="set null"
    )
    gross_amount = fields.Float(string="الإجمالي (ج.م)")
    commission = fields.Float(string="عمولة المنصّة (ج.م)")
    net_amount = fields.Float(string="صافي المستحق (ج.م)")
    currency_label = fields.Char(string="العملة", default="EGP")
    status = fields.Selection(
        [
            ("pending", "مستحق"),
            ("settled", "تمت التسوية"),
        ],
        string="الحالة",
        default="pending",
        required=True,
        tracking=True,
    )
    settled_at = fields.Datetime(string="تاريخ التسوية", readonly=True)

    _sql_constraints = [
        (
            "uniq_payment",
            "unique(payment_id)",
            "لكل عملية دفع قيد مستحقات واحد فقط.",
        ),
    ]

    def action_settle(self):
        for rec in self:
            if rec.status == "settled":
                continue
            rec.write(
                {
                    "status": "settled",
                    "settled_at": fields.Datetime.now(),
                }
            )

    def action_reset_pending(self):
        for rec in self:
            rec.write({"status": "pending", "settled_at": False})
