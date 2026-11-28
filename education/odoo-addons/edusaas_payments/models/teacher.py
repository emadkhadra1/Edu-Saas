from odoo import api, fields, models


class EdusaasTeacher(models.Model):
    _inherit = "edusaas.teacher"

    commission_rate = fields.Float(
        string="نسبة عمولة المنصّة (%)", default=15.0
    )
    instapay_address = fields.Char(
        string="عنوان إنستاباي (IPA)",
        help="العنوان الذي يحوّل عليه الطلاب، مثل name@instapay",
    )
    wallet_number = fields.Char(
        string="رقم المحفظة الإلكترونية",
        help="رقم فودافون كاش أو غيرها لاستلام التحويلات",
    )
    payout_ids = fields.One2many(
        "edusaas.payout", "teacher_id", string="قيود المستحقات"
    )
    payouts_count = fields.Integer(
        string="عدد القيود", compute="_compute_earnings", store=False
    )
    gross_total = fields.Float(
        string="إجمالي التحصيل (ج.م)", compute="_compute_earnings", store=False
    )
    commission_total = fields.Float(
        string="إجمالي العمولة (ج.م)", compute="_compute_earnings", store=False
    )
    net_total = fields.Float(
        string="إجمالي الصافي (ج.م)", compute="_compute_earnings", store=False
    )
    pending_balance = fields.Float(
        string="رصيد مستحق (ج.م)", compute="_compute_earnings", store=False
    )
    settled_total = fields.Float(
        string="تمت تسويته (ج.م)", compute="_compute_earnings", store=False
    )

    @api.depends(
        "payout_ids",
        "payout_ids.net_amount",
        "payout_ids.gross_amount",
        "payout_ids.commission",
        "payout_ids.status",
        "payout_ids.beneficiary_type",
    )
    def _compute_earnings(self):
        for rec in self:
            payouts = rec.payout_ids.filtered(
                lambda p: p.beneficiary_type == "teacher"
            )
            rec.payouts_count = len(payouts)
            rec.gross_total = sum(payouts.mapped("gross_amount"))
            rec.commission_total = sum(payouts.mapped("commission"))
            rec.net_total = sum(payouts.mapped("net_amount"))
            rec.pending_balance = sum(
                payouts.filtered(lambda p: p.status == "pending").mapped(
                    "net_amount"
                )
            )
            rec.settled_total = sum(
                payouts.filtered(lambda p: p.status == "settled").mapped(
                    "net_amount"
                )
            )

    def action_view_payouts(self):
        self.ensure_one()
        return {
            "type": "ir.actions.act_window",
            "name": "محفظة المستحقات",
            "res_model": "edusaas.payout",
            "view_mode": "list,form",
            "domain": [("teacher_id", "=", self.id)],
            "context": {"default_teacher_id": self.id},
        }
