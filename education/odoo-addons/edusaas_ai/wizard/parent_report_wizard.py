from datetime import timedelta

from odoo import _, fields, models
from odoo.exceptions import UserError

SYSTEM = (
    "تكتب رسائل واتساب قصيرة من مدرّس أو إدارة سنتر في مصر إلى ولي أمر عن مستوى ابنه، "
    "بالعامية المصرية المهذبة والبسيطة. التزم بالبيانات المعطاة فقط ولا تخترع أرقامًا أو أحداثًا، "
    "وإن لم تتوفر بيانات عن شيء فلا تذكره. ابدأ بنقطة إيجابية صادقة إن وُجدت، ثم اذكر نقطة تحتاج "
    "اهتمامًا بلطف مع اقتراح عملي واحد. الطول: من 60 إلى 110 كلمة، بدون عناوين وبدون إيموجي كثير. "
    "استخدم العلامتين [اسم الطالب] و[اسم ولي الأمر] كما هما بالضبط ولا تكتب أي اسم حقيقي."
)


class EdusaasAiParentReportWizard(models.TransientModel):
    _name = "edusaas.ai.parent.report.wizard"
    _description = "تقرير ولي الأمر بالذكاء الاصطناعي"

    student_id = fields.Many2one("edusaas.student", string="الطالب", required=True)
    period = fields.Selection(
        [("week", "الأسبوع الماضي"), ("month", "الشهر الماضي")],
        string="الفترة",
        default="week",
        required=True,
    )
    tone = fields.Selection(
        [("friendly", "ودود"), ("formal", "رسمي")],
        string="الأسلوب",
        default="friendly",
        required=True,
    )
    teacher_note = fields.Char(
        string="ملاحظة منك (اختياري)",
        help="مثال: محتاج يراجع الباب الثالث قبل الامتحان.",
    )
    include_payment_note = fields.Boolean(
        string="تلميح لطيف بالمستحقات المتأخرة (إن وُجدت)"
    )

    def _collect_facts(self):
        student = self.student_id
        days = 7 if self.period == "week" else 30
        since = fields.Datetime.now() - timedelta(days=days)
        facts = []
        if student.avg_score:
            facts.append("متوسط درجاته العام: %.1f" % student.avg_score)
        if student.attendance_rate:
            facts.append("نسبة حضوره الإجمالية: %.0f%%" % student.attendance_rate)

        results = self.env["edusaas.exam.result"].search(
            [("student_id", "=", student.id)], order="submitted_at desc", limit=5
        )
        for res in results:
            facts.append(
                "امتحان «%s»: %s من %s"
                % (res.exam_id.name, res.score, res.total_marks)
            )

        if "edusaas.attendance" in self.env:
            visits = self.env["edusaas.attendance"].search_count(
                [
                    ("student_id", "=", student.id),
                    ("state", "=", "allowed"),
                    ("check_in", ">=", since),
                ]
            )
            facts.append(
                "عدد مرات حضوره في %s: %s"
                % ("الأسبوع الماضي" if days == 7 else "الشهر الماضي", visits)
            )

        if self.include_payment_note and self.env["edusaas.payment"].search_count(
            [("student_id", "=", student.id), ("status", "=", "overdue")]
        ):
            facts.append("عليه مدفوعات متأخرة (اذكرها بلطف شديد في جملة واحدة)")
        if self.teacher_note:
            facts.append("ملاحظة المدرّس: %s" % self.teacher_note)
        return facts

    def action_generate(self):
        self.ensure_one()
        facts = self._collect_facts()
        if not facts:
            raise UserError(_("لا توجد بيانات كافية عن الطالب لكتابة تقرير."))

        tone = "ودود ودافئ" if self.tone == "friendly" else "رسمي ومحترم"
        user = "الأسلوب: %s.\nالبيانات:\n- %s" % (tone, "\n- ".join(facts))
        center = self.student_id.center_id
        text = self.env["edusaas.ai.service"].complete(
            "parent_report", SYSTEM, user, tier="fast", max_tokens=500, center=center
        )

        student = self.student_id
        parent_name = (
            student.parent_id.name or student.parent_name or _("ولي الأمر")
        )
        text = text.replace("[اسم الطالب]", student.name_ar or student.name).replace(
            "[اسم ولي الأمر]", parent_name
        )
        generation = self.env["edusaas.ai.generation"].create(
            {
                "name": _("تقرير %s") % (student.name_ar or student.name),
                "kind": "parent_report",
                "center_id": center.id if center else False,
                "teacher_id": student.teacher_id.id,
                "student_id": student.id,
                "message_text": text,
            }
        )
        return {
            "type": "ir.actions.act_window",
            "res_model": "edusaas.ai.generation",
            "res_id": generation.id,
            "view_mode": "form",
        }
