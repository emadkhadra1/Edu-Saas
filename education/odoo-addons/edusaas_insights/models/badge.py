from urllib.parse import quote

from odoo import api, fields, models, _
from odoo.exceptions import UserError


class EdusaasBadge(models.Model):
    _name = "edusaas.badge"
    _description = "تعريف شارة تعليمية"
    _order = "sequence, id"

    name = fields.Char(string="اسم الشارة", required=True, translate=False)
    code = fields.Char(string="الرمز", required=True)
    icon = fields.Char(string="أيقونة", default="🏅")
    description = fields.Char(string="شرط الحصول عليها")
    sequence = fields.Integer(default=10)
    active = fields.Boolean(default=True)

    _sql_constraints = [("code_uniq", "unique(code)", "رمز الشارة موجود بالفعل.")]


class EdusaasStudentBadge(models.Model):
    _name = "edusaas.student.badge"
    _description = "شارة ممنوحة لطالب"
    _order = "awarded_at desc, id desc"

    student_id = fields.Many2one("edusaas.student", string="الطالب", required=True, ondelete="cascade", index=True)
    badge_id = fields.Many2one("edusaas.badge", string="الشارة", required=True, ondelete="restrict")
    awarded_at = fields.Datetime(string="تاريخ المنح", default=fields.Datetime.now)
    reason = fields.Char(string="السبب")
    exam_id = fields.Many2one("edusaas.exam", string="الامتحان", ondelete="set null")
    period = fields.Char(string="الفترة")

    @api.model
    def award(self, student, badge_code, reason="", exam=None, period=""):
        """يمنح الشارة مرة واحدة فقط لنفس (الطالب، الشارة، الامتحان، الفترة)."""
        badge = self.env["edusaas.badge"].search([("code", "=", badge_code)], limit=1)
        if not badge:
            return self.browse()
        domain = [
            ("student_id", "=", student.id),
            ("badge_id", "=", badge.id),
            ("exam_id", "=", exam.id if exam else False),
            ("period", "=", period or False),
        ]
        if self.search_count(domain):
            return self.browse()
        return self.create({
            "student_id": student.id,
            "badge_id": badge.id,
            "reason": reason,
            "exam_id": exam.id if exam else False,
            "period": period or False,
        })

    def action_congratulate_whatsapp(self):
        """يفتح واتساب برسالة تهنئة جاهزة لولي الأمر؛ الإرسال بيد المعلم."""
        self.ensure_one()
        s = self.student_id
        phone = "".join(c for c in (s.parent_phone or "") if c.isdigit())
        if not phone:
            raise UserError(_("لا يوجد رقم هاتف لولي الأمر."))
        if phone.startswith("0"):
            phone = "20" + phone[1:]
        text = "مبروك! %s حصل على شارة «%s» %s. %s" % (
            s.name_ar or s.name, self.badge_id.name, self.badge_id.icon or "",
            self.reason or "",
        )
        return {
            "type": "ir.actions.act_url",
            "url": "https://wa.me/%s?text=%s" % (phone, quote(text)),
            "target": "new",
        }
