from datetime import timedelta

from markupsafe import Markup, escape

from odoo import api, fields, models, _
from odoo.exceptions import UserError

WEAK_EXAM_PCT = 60.0
MIN_SUBMISSIONS = 3


class EdusaasBriefing(models.Model):
    _name = "edusaas.briefing"
    _description = "موجز تعليمي للمعلم"
    _inherit = ["mail.thread"]
    _order = "date_to desc, id desc"

    teacher_id = fields.Many2one("edusaas.teacher", string="المعلم", required=True, ondelete="cascade", index=True)
    date_from = fields.Date(string="من", required=True)
    date_to = fields.Date(string="إلى", required=True)
    content = fields.Html(string="الموجز", sanitize=True, readonly=True)
    ai_summary = fields.Text(string="✨ ملخص بالذكاء الاصطناعي (مسودة للمراجعة)")
    struggling_count = fields.Integer(string="متعثرون")
    declining_count = fields.Integer(string="في تراجع")
    excellent_count = fields.Integer(string="متفوقون")
    weak_exams_count = fields.Integer(string="امتحانات ضعيفة")
    name = fields.Char(compute="_compute_name", store=True)

    @api.depends("teacher_id", "date_from", "date_to")
    def _compute_name(self):
        for rec in self:
            rec.name = "موجز %s (%s → %s)" % (rec.teacher_id.name or "", rec.date_from or "", rec.date_to or "")

    @api.model
    def generate_for(self, teacher, date_to=None, days=7):
        date_to = date_to or fields.Date.context_today(self)
        date_from = date_to - timedelta(days=days)
        rec = self.create({"teacher_id": teacher.id, "date_from": date_from, "date_to": date_to})
        rec._build()
        return rec

    def _build(self):
        Result = self.env["edusaas.exam.result"]
        Badge = self.env["edusaas.student.badge"]
        for rec in self:
            t = rec.teacher_id
            start = fields.Datetime.to_datetime(rec.date_from)
            end = fields.Datetime.to_datetime(rec.date_to) + timedelta(days=1)
            results = Result.search([
                ("exam_id.teacher_id", "=", t.id),
                ("submitted_at", ">=", start),
                ("submitted_at", "<", end),
                ("total_marks", ">", 0),
            ])
            by_exam = {}
            for r in results:
                by_exam.setdefault(r.exam_id, []).append(r.score / r.total_marks * 100.0)
            weak = sorted(
                [(e, sum(v) / len(v), len(v)) for e, v in by_exam.items()
                 if len(v) >= MIN_SUBMISSIONS and sum(v) / len(v) < WEAK_EXAM_PCT],
                key=lambda x: x[1],
            )
            students = t.student_ids
            struggling = students.filtered(lambda s: s.level == "struggling")
            declining = students.filtered(lambda s: s.trend == "down")
            excellent = students.filtered(lambda s: s.level == "excellent")
            new_badges = Badge.search([
                ("student_id", "in", students.ids),
                ("awarded_at", ">=", start), ("awarded_at", "<", end),
            ])
            dist = {k: len(students.filtered(lambda s, k=k: s.level == k)) for k, _l in self.env["edusaas.student"]._fields["level"].selection}

            def names(recs, extra=None):
                items = []
                for s in recs[:15]:
                    label = escape(s.name_ar or s.name)
                    if extra:
                        label = Markup("%s (%s)") % (label, extra(s))
                    items.append(Markup("<li>") + label + Markup("</li>"))
                return Markup("<ul>%s</ul>") % Markup("").join(items) if items else Markup("<p>لا يوجد.</p>")

            html = Markup("<h3>📌 نقاط تحتاج تركيزك</h3>")
            html += Markup("<h4>امتحانات متوسطها ضعيف (أقل من %d٪)</h4>") % WEAK_EXAM_PCT
            if weak:
                html += Markup("<ul>") + Markup("").join(
                    Markup("<li>%s — المتوسط %s٪ (%s طالب) → فكّر في إعادة شرح هذا الدرس</li>")
                    % (e.name, round(avg), n) for e, avg, n in weak
                ) + Markup("</ul>")
            else:
                html += Markup("<p>لا توجد امتحانات ضعيفة هذه الفترة 👍</p>")
            html += Markup("<h4>طلاب متعثرون (%s)</h4>") % len(struggling)
            html += names(struggling, lambda s: "%d٪" % round(s.recent_avg_pct))
            html += Markup("<h4>طلاب في تراجع (%s)</h4>") % len(declining)
            html += names(declining, lambda s: "%+d٪" % round(s.trend_delta))
            html += Markup("<h3>🌟 المتفوقون (%s)</h3>") % len(excellent)
            html += names(excellent, lambda s: "%d٪" % round(s.recent_avg_pct))
            html += Markup("<h4>شارات جديدة (%s)</h4>") % len(new_badges)
            html += Markup("<ul>") + Markup("").join(
                Markup("<li>%s %s — %s</li>") % (b.badge_id.icon or "", b.student_id.name_ar or b.student_id.name, b.badge_id.name)
                for b in new_badges[:20]
            ) + Markup("</ul>") if new_badges else Markup("<p>لا شارات جديدة.</p>")
            labels = dict(self.env["edusaas.student"]._fields["level"].selection)
            html += Markup("<h3>📊 توزيع المستويات</h3><ul>") + Markup("").join(
                Markup("<li>%s: %s</li>") % (labels[k], v) for k, v in dist.items()
            ) + Markup("</ul>")
            rec.write({
                "content": html,
                "struggling_count": len(struggling),
                "declining_count": len(declining),
                "excellent_count": len(excellent),
                "weak_exams_count": len(weak),
            })

    def action_rebuild(self):
        self._build()

    def action_ai_summary(self):
        """ملخص اختياري بالذكاء الاصطناعي من الأرقام فقط (دون أسماء الطلاب)."""
        self.ensure_one()
        if "edusaas.ai.service" not in self.env:
            raise UserError(_("وحدة الذكاء الاصطناعي غير مثبتة."))
        facts = (
            "متعثرون: %s، في تراجع: %s، متفوقون: %s، امتحانات ضعيفة: %s."
            % (self.struggling_count, self.declining_count, self.excellent_count, self.weak_exams_count)
        )
        system = (
            "أنت مساعد تعليمي. اكتب بالعربية المصرية المبسطة 3 جمل قصيرة "
            "فيها نصيحة عملية للمعلم بناءً على الأرقام فقط. لا تخترع معلومات."
        )
        self.ai_summary = self.env["edusaas.ai.service"].complete(
            "teacher_briefing", system, facts, tier="fast", max_tokens=300,
            center=self.teacher_id.center_id,
        )

    @api.model
    def _cron_weekly_briefings(self):
        for teacher in self.env["edusaas.teacher"].search([("status", "=", "active")]):
            self.generate_for(teacher)

    @api.model
    def _cron_award_badges(self):
        """شبكة أمان يومية: تعيد فحص آخر نتائج الأسبوع."""
        since = fields.Datetime.now() - timedelta(days=7)
        for r in self.env["edusaas.exam.result"].search([("submitted_at", ">=", since)]):
            r.student_id._award_badges_for(r)
