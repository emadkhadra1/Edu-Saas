from urllib.parse import quote

from odoo import _, fields, models
from odoo.exceptions import UserError


class EdusaasInquiry(models.Model):
    _name = "edusaas.inquiry"
    _description = "استفسار من الموقع العام"
    _inherit = ["mail.thread"]
    _order = "create_date desc"

    name = fields.Char(string="الاسم", required=True)
    phone = fields.Char(string="الهاتف", required=True)
    grade = fields.Char(string="الصف")
    source = fields.Char(string="المصدر (كود المنشور)", index=True)
    message = fields.Text(string="الرسالة")
    teacher_id = fields.Many2one("edusaas.teacher", string="المعلم", ondelete="set null")
    center_id = fields.Many2one("edusaas.center", string="السنتر", ondelete="set null")
    state = fields.Selection(
        [("new", "جديد"), ("contacted", "تم التواصل"), ("closed", "مغلق")],
        string="الحالة", default="new", tracking=True,
    )

    def action_contacted(self):
        self.write({"state": "contacted"})

    def action_close(self):
        self.write({"state": "closed"})

    def action_whatsapp(self):
        self.ensure_one()
        phone = "".join(c for c in (self.phone or "") if c.isdigit())
        if phone.startswith("0"):
            phone = "20" + phone[1:]
        if not phone:
            raise UserError(_("رقم الهاتف غير صالح."))
        text = "أهلًا %s، شكرًا لتواصلك معنا بخصوص الحجز. كيف نقدر نساعدك؟" % self.name
        self.state = "contacted" if self.state == "new" else self.state
        return {"type": "ir.actions.act_url", "url": "https://wa.me/%s?text=%s" % (phone, quote(text)), "target": "new"}
