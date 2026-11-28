import secrets

from odoo import _, api, fields, models
from odoo.exceptions import ValidationError


class EdusaasStudent(models.Model):
    _inherit = "edusaas.student"

    barcode = fields.Char(
        string="الباركود",
        copy=False,
        index=True,
        readonly=True,
        help="كود فريد يُطبع على كارت الطالب ويُمسح عند بوابة السنتر.",
    )
    attendance_ids = fields.One2many(
        "edusaas.attendance", "student_id", string="سجل الحضور"
    )
    attendance_count = fields.Integer(
        string="مرات الحضور", compute="_compute_attendance_count"
    )

    @api.depends("attendance_ids.state")
    def _compute_attendance_count(self):
        for rec in self:
            rec.attendance_count = len(
                rec.attendance_ids.filtered(lambda a: a.state == "allowed")
            )

    def _generate_barcode_value(self):
        """رقم تسلسلي + جزء عشوائي حتى لا يمكن تخمين كود طالب آخر."""
        seq = self.env["ir.sequence"].sudo().next_by_code("edusaas.student.barcode")
        return "%s%04d" % (seq, secrets.randbelow(10000))

    def _assign_barcodes(self):
        for rec in self.filtered(lambda r: not r.barcode):
            rec.barcode = rec._generate_barcode_value()

    @api.model_create_multi
    def create(self, vals_list):
        records = super().create(vals_list)
        records._assign_barcodes()
        return records

    @api.constrains("barcode")
    def _check_barcode_unique(self):
        for rec in self.filtered("barcode"):
            if self.sudo().search_count(
                [("barcode", "=", rec.barcode), ("id", "!=", rec.id)]
            ):
                raise ValidationError(_("الباركود مكرر: %s") % rec.barcode)

    def action_regenerate_barcode(self):
        """إصدار باركود جديد (مثلًا عند ضياع الكارت) — القديم يتوقف فورًا."""
        for rec in self:
            rec.barcode = rec._generate_barcode_value()
            rec.message_post(body=_("تم إصدار باركود جديد وإلغاء القديم."))

    def action_view_attendance(self):
        self.ensure_one()
        return {
            "type": "ir.actions.act_window",
            "name": _("سجل الحضور"),
            "res_model": "edusaas.attendance",
            "view_mode": "list,form",
            "domain": [("student_id", "=", self.id)],
            "context": {"default_student_id": self.id},
        }
