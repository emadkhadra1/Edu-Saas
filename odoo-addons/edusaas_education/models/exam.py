from odoo import api, fields, models


class EdusaasExam(models.Model):
    _name = "edusaas.exam"
    _description = "امتحان"
    _inherit = ["mail.thread"]
    _order = "create_date desc"

    name = fields.Char(string="العنوان", required=True, tracking=True)
    title_ar = fields.Char(string="العنوان بالعربي")
    subject = fields.Char(string="المادة", required=True)
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", required=True, ondelete="cascade"
    )
    group_id = fields.Many2one(
        "edusaas.group", string="المجموعة", ondelete="set null"
    )
    exam_type = fields.Selection(
        [
            ("mcq", "اختيار من متعدد"),
            ("essay", "مقالي"),
            ("mixed", "مختلط"),
        ],
        string="النوع",
        default="mcq",
        required=True,
    )
    questions_count = fields.Integer(string="عدد الأسئلة")
    duration = fields.Integer(string="المدة (دقيقة)")
    total_marks = fields.Integer(string="الدرجة الكلية", required=True)
    status = fields.Selection(
        [
            ("draft", "مسودة"),
            ("published", "منشور"),
            ("closed", "مغلق"),
        ],
        string="الحالة",
        default="draft",
        tracking=True,
    )
    scheduled_at = fields.Datetime(string="موعد الامتحان")
    result_ids = fields.One2many(
        "edusaas.exam.result", "exam_id", string="النتائج"
    )
    submissions_count = fields.Integer(
        string="عدد التسليمات", compute="_compute_stats", store=True
    )
    avg_score = fields.Float(
        string="متوسط الدرجات", compute="_compute_stats", store=True
    )

    @api.depends("result_ids", "result_ids.score")
    def _compute_stats(self):
        for rec in self:
            results = rec.result_ids
            rec.submissions_count = len(results)
            rec.avg_score = (
                sum(results.mapped("score")) / len(results) if results else 0.0
            )
