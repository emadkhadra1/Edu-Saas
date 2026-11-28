from odoo import _, api, fields, models
from odoo.exceptions import UserError


class EdusaasCashClosing(models.Model):
    _name = "edusaas.cash.closing"
    _description = "تقفيل وردية التحصيل النقدي"
    _inherit = ["mail.thread"]
    _order = "date desc, id desc"

    name = fields.Char(
        string="رقم التقفيل",
        required=True,
        copy=False,
        readonly=True,
        default=lambda self: self.env["ir.sequence"].next_by_code(
            "edusaas.cash.closing"
        )
        or "/",
    )
    cashier_id = fields.Many2one(
        "res.users",
        string="أمين الصندوق",
        required=True,
        default=lambda self: self.env.user,
        tracking=True,
    )
    center_id = fields.Many2one(
        "edusaas.center", string="السنتر", tracking=True
    )
    date = fields.Date(
        string="التاريخ", required=True, default=fields.Date.context_today
    )
    state = fields.Selection(
        [("draft", "مفتوحة"), ("closed", "مقفلة")],
        string="الحالة",
        default="draft",
        tracking=True,
    )
    payment_ids = fields.One2many(
        "edusaas.payment", "closing_id", string="المقبوضات النقدية"
    )
    payments_count = fields.Integer(
        string="عدد الإيصالات", compute="_compute_totals", store=True
    )
    expected_amount = fields.Float(
        string="المتوقع في الدرج (ج.م)", compute="_compute_totals", store=True
    )
    counted_amount = fields.Float(string="المعدود فعليًا (ج.م)", tracking=True)
    difference = fields.Float(
        string="الفرق (ج.م)", compute="_compute_totals", store=True
    )
    note = fields.Text(string="ملاحظات")

    @api.depends("payment_ids", "payment_ids.amount", "counted_amount")
    def _compute_totals(self):
        for rec in self:
            rec.payments_count = len(rec.payment_ids)
            rec.expected_amount = sum(rec.payment_ids.mapped("amount"))
            rec.difference = rec.counted_amount - rec.expected_amount

    def action_load_payments(self):
        """يضم كل المقبوضات النقدية غير المقفلة لهذا الكاشير (وللسنتر إن حُدد)."""
        for rec in self:
            if rec.state == "closed":
                raise UserError(_("الوردية مقفلة بالفعل."))
            domain = [
                ("method", "=", "cash"),
                ("status", "=", "paid"),
                ("received_by", "=", rec.cashier_id.id),
                ("closing_id", "=", False),
            ]
            if rec.center_id:
                domain.append(("center_id", "=", rec.center_id.id))
            rec.payment_ids = [(4, p.id) for p in self.env["edusaas.payment"].search(domain)]

    def action_close(self):
        for rec in self:
            if rec.state == "closed":
                continue
            if not rec.payment_ids:
                raise UserError(_("لا توجد مقبوضات نقدية في هذه الوردية."))
            if rec.difference and not rec.note:
                raise UserError(
                    _("يوجد فرق في الدرج (%(diff)s ج.م)، اكتب سببه في الملاحظات قبل التقفيل.")
                    % {"diff": rec.difference}
                )
            rec.state = "closed"

    def action_reopen(self):
        if not self.env.user.has_group("edusaas.group_edusaas_manager"):
            raise UserError(_("إعادة فتح الوردية للمدير فقط."))
        self.write({"state": "draft"})

    def unlink(self):
        if any(r.state == "closed" for r in self):
            raise UserError(_("لا يمكن حذف وردية مقفلة."))
        return super().unlink()
