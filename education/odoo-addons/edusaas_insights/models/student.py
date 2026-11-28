from datetime import datetime

from odoo import api, fields, models

RECENT_N = 5
TREND_DELTA = 8.0

LEVELS = [
    ("excellent", "متفوق"),
    ("good", "جيد"),
    ("support", "يحتاج دعم"),
    ("struggling", "متعثر"),
    ("none", "لا توجد نتائج"),
]
TRENDS = [
    ("up", "في تحسّن"),
    ("flat", "مستقر"),
    ("down", "في تراجع"),
    ("none", "—"),
]


def level_for(pct):
    if pct >= 85:
        return "excellent"
    if pct >= 65:
        return "good"
    if pct >= 50:
        return "support"
    return "struggling"


class EdusaasStudent(models.Model):
    _inherit = "edusaas.student"

    exam_result_ids = fields.One2many("edusaas.exam.result", "student_id", string="نتائج الامتحانات")
    results_count = fields.Integer(compute="_compute_performance", store=True)
    recent_avg_pct = fields.Float(string="متوسط آخر النتائج %", compute="_compute_performance", store=True, digits=(5, 1))
    level = fields.Selection(LEVELS, string="المستوى", compute="_compute_performance", store=True, default="none")
    trend = fields.Selection(TRENDS, string="الاتجاه", compute="_compute_performance", store=True, default="none")
    trend_delta = fields.Float(string="التغير %", compute="_compute_performance", store=True, digits=(5, 1))
    badge_ids = fields.One2many("edusaas.student.badge", "student_id", string="الشارات")
    badge_count = fields.Integer(compute="_compute_badge_count")

    @api.depends("exam_result_ids.score", "exam_result_ids.total_marks", "exam_result_ids.submitted_at")
    def _compute_performance(self):
        for rec in self:
            results = rec.exam_result_ids.filtered(lambda r: r.total_marks).sorted(
                lambda r: r.submitted_at or datetime.min
            )
            pcts = [r.score / r.total_marks * 100.0 for r in results]
            rec.results_count = len(pcts)
            if not pcts:
                rec.recent_avg_pct = 0.0
                rec.level = "none"
                rec.trend = "none"
                rec.trend_delta = 0.0
                continue
            recent = pcts[-RECENT_N:]
            avg = sum(recent) / len(recent)
            rec.recent_avg_pct = avg
            rec.level = level_for(avg)
            if len(pcts) >= 4:
                half = len(recent) // 2 or 1
                older, newer = recent[:-half], recent[-half:]
                if older:
                    delta = sum(newer) / len(newer) - sum(older) / len(older)
                    rec.trend_delta = delta
                    rec.trend = "up" if delta >= TREND_DELTA else "down" if delta <= -TREND_DELTA else "flat"
                    continue
            rec.trend_delta = 0.0
            rec.trend = "flat"

    def _compute_badge_count(self):
        for rec in self:
            rec.badge_count = len(rec.badge_ids)

    def action_view_badges(self):
        self.ensure_one()
        return {
            "type": "ir.actions.act_window",
            "name": "الشارات",
            "res_model": "edusaas.student.badge",
            "view_mode": "list",
            "domain": [("student_id", "=", self.id)],
        }

    def _award_badges_for(self, result):
        """يُستدعى بعد تسجيل نتيجة امتحان."""
        self.ensure_one()
        Badge = self.env["edusaas.student.badge"]
        if not result.total_marks:
            return
        pct = result.score / result.total_marks * 100.0
        exam = result.exam_id
        name = exam.name or ""
        if pct >= 100:
            Badge.award(self, "perfect_score", "درجة كاملة في %s" % name, exam)
        # الأول على الامتحان (بعد ٣ تسليمات على الأقل)
        others = self.env["edusaas.exam.result"].search(
            [("exam_id", "=", exam.id), ("total_marks", ">", 0)]
        )
        if len(others) >= 3 and pct >= 85:
            best = max(r.score / r.total_marks for r in others)
            if result.score / result.total_marks >= best:
                Badge.award(self, "top_performer", "الأول على %s" % name, exam)
        previous = self.exam_result_ids.filtered(
            lambda r: r.id != result.id and r.total_marks
            and (r.submitted_at or datetime.min) < (result.submitted_at or datetime.max)
        ).sorted(lambda r: r.submitted_at or datetime.min)
        if previous:
            last = previous[-1]
            if pct - last.score / last.total_marks * 100.0 >= 20:
                Badge.award(self, "big_jump", "قفزة في المستوى عند %s" % name, exam)
        chronological = self.exam_result_ids.filtered(lambda r: r.total_marks).sorted(
            lambda r: r.submitted_at or datetime.min
        )
        last3 = chronological[-3:]
        if len(last3) == 3 and all(r.score / r.total_marks >= 0.75 for r in last3):
            period = fields.Date.context_today(self).strftime("%Y-%m")
            Badge.award(self, "consistency", "ثلاث نتائج متتالية فوق ٧٥٪", period=period)
