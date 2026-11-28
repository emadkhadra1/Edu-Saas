import re
from urllib.parse import quote

from odoo import _, fields, models
from odoo.exceptions import UserError


class EdusaasAiGeneration(models.Model):
    _name = "edusaas.ai.generation"
    _description = "مخرجات الذكاء الاصطناعي"
    _inherit = ["mail.thread"]
    _order = "create_date desc, id desc"

    name = fields.Char(string="العنوان", required=True)
    kind = fields.Selection(
        [("exam", "أسئلة امتحان"), ("parent_report", "تقرير ولي أمر")],
        string="النوع",
        required=True,
        index=True,
    )
    state = fields.Selection(
        [("draft", "مسودة (تحتاج مراجعة)"), ("approved", "معتمد")],
        string="الحالة",
        default="draft",
        tracking=True,
    )
    user_id = fields.Many2one(
        "res.users", string="أنشأه", default=lambda self: self.env.user, readonly=True
    )
    center_id = fields.Many2one("edusaas.center", string="السنتر")
    teacher_id = fields.Many2one("edusaas.teacher", string="المدرّس")
    student_id = fields.Many2one("edusaas.student", string="الطالب")
    subject = fields.Char(string="المادة")
    exam_type = fields.Selection(
        [("mcq", "اختيار من متعدد"), ("essay", "مقالي"), ("mixed", "مختلط")],
        string="نوع الامتحان",
    )
    total_marks = fields.Integer(string="الدرجة الكلية")
    questions_count = fields.Integer(string="عدد الأسئلة")
    output_html = fields.Html(string="الأسئلة والإجابات", sanitize=True)
    message_text = fields.Text(string="نص الرسالة (قابل للتعديل)")
    exam_id = fields.Many2one("edusaas.exam", string="الامتحان المنشأ", readonly=True)

    # ------------------------------------------------------------------
    def action_approve(self):
        self.write({"state": "approved"})

    def action_back_to_draft(self):
        self.write({"state": "draft"})

    def action_create_exam(self):
        self.ensure_one()
        if self.kind != "exam" or not self.output_html:
            raise UserError(_("هذا السجل ليس أسئلة امتحان."))
        if self.exam_id:
            raise UserError(_("تم إنشاء الامتحان من هذه الأسئلة بالفعل."))
        if not self.teacher_id:
            raise UserError(_("حدد المدرّس أولًا."))
        exam = self.env["edusaas.exam"].create(
            {
                "name": self.name,
                "subject": self.subject or self.name,
                "teacher_id": self.teacher_id.id,
                "exam_type": self.exam_type or "mcq",
                "questions_count": self.questions_count,
                "total_marks": self.total_marks or 0,
                "status": "draft",
            }
        )
        exam.message_post(body=self.output_html, subject=_("أسئلة مولّدة بالذكاء الاصطناعي"))
        self.exam_id = exam
        self.state = "approved"
        return {
            "type": "ir.actions.act_window",
            "res_model": "edusaas.exam",
            "res_id": exam.id,
            "view_mode": "form",
        }

    def _parent_phone_international(self):
        self.ensure_one()
        raw = (
            self.student_id.parent_id.phone
            or self.student_id.parent_phone
            or ""
        )
        digits = re.sub(r"\D", "", raw)
        if digits.startswith("00"):
            digits = digits[2:]
        if digits.startswith("0"):
            digits = "20" + digits[1:]
        return digits

    def action_whatsapp(self):
        """يفتح واتساب برسالة جاهزة؛ الإرسال الفعلي بيد المدرّس بعد المراجعة."""
        self.ensure_one()
        if self.kind != "parent_report" or not self.message_text:
            raise UserError(_("لا توجد رسالة جاهزة للإرسال."))
        phone = self._parent_phone_international()
        if not phone:
            raise UserError(_("لا يوجد رقم هاتف لولي الأمر."))
        self.state = "approved"
        return {
            "type": "ir.actions.act_url",
            "url": "https://wa.me/%s?text=%s" % (phone, quote(self.message_text)),
            "target": "new",
        }
