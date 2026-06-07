from odoo import _, api, fields, models
from odoo.exceptions import ValidationError


class EdusaasSubscriptionPlan(models.Model):
    _name = "edusaas.subscription.plan"
    _description = "باقة اشتراك"
    _order = "price"

    name = fields.Char(string="اسم الباقة", required=True)
    name_ar = fields.Char(string="الاسم بالعربي")
    target_type = fields.Selection(
        [
            ("teacher", "مدرّس"),
            ("center", "سنتر"),
        ],
        string="موجّهة لـ",
    )
    price = fields.Float(string="السعر (ج.م)", required=True)
    billing_cycle = fields.Selection(
        [
            ("monthly", "شهري"),
            ("quarterly", "ربع سنوي"),
            ("yearly", "سنوي"),
        ],
        string="دورة الفوترة",
        default="monthly",
    )
    features = fields.Text(string="المميزات")
    max_students = fields.Integer(string="أقصى عدد طلاب")
    storage_gb = fields.Integer(string="مساحة التخزين (جيجا)")
    ai_credits = fields.Integer(string="رصيد الذكاء الاصطناعي")
    popular = fields.Boolean(string="الأكثر طلبًا")

    subscription_ids = fields.One2many(
        "edusaas.subscription", "plan_id", string="الاشتراكات"
    )


class EdusaasSubscription(models.Model):
    _name = "edusaas.subscription"
    _description = "اشتراك"
    _inherit = ["mail.thread"]
    _order = "start_date desc"
    _rec_name = "display_name"

    display_name = fields.Char(
        string="المرجع", compute="_compute_display_name", store=True
    )
    user_type = fields.Selection(
        [
            ("teacher", "مدرّس"),
            ("center", "سنتر"),
            ("student", "طالب"),
        ],
        string="نوع المشترك",
        required=True,
    )
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", ondelete="cascade"
    )
    center_id = fields.Many2one(
        "edusaas.center", string="السنتر", ondelete="cascade"
    )
    student_id = fields.Many2one(
        "edusaas.student", string="الطالب", ondelete="cascade"
    )
    plan_id = fields.Many2one(
        "edusaas.subscription.plan", string="الباقة", required=True
    )
    plan_name = fields.Char(
        string="اسم الباقة", related="plan_id.name", store=True, readonly=True
    )
    status = fields.Selection(
        [
            ("trial", "تجريبي"),
            ("active", "نشط"),
            ("expired", "منتهي"),
            ("cancelled", "ملغى"),
        ],
        string="الحالة",
        default="active",
        tracking=True,
    )
    start_date = fields.Date(
        string="تاريخ البداية", required=True, default=fields.Date.context_today
    )
    end_date = fields.Date(string="تاريخ الانتهاء")
    amount = fields.Float(string="المبلغ (ج.م)")
    currency_label = fields.Char(string="العملة", default="EGP")
    auto_renew = fields.Boolean(string="تجديد تلقائي", default=True)

    @api.depends(
        "user_type", "teacher_id", "center_id", "student_id", "plan_id"
    )
    def _compute_display_name(self):
        for rec in self:
            subscriber = (
                rec.teacher_id.name
                or rec.center_id.name
                or rec.student_id.name
                or ""
            )
            plan = rec.plan_id.name or ""
            rec.display_name = ("%s - %s" % (subscriber, plan)).strip(" -")

    @api.constrains(
        "user_type", "teacher_id", "center_id", "student_id"
    )
    def _check_subscriber_consistency(self):
        field_by_type = {
            "teacher": "teacher_id",
            "center": "center_id",
            "student": "student_id",
        }
        for rec in self:
            expected = field_by_type.get(rec.user_type)
            set_fields = [
                fname
                for fname in ("teacher_id", "center_id", "student_id")
                if rec[fname]
            ]
            if len(set_fields) != 1 or set_fields[0] != expected:
                raise ValidationError(
                    _(
                        "لازم تحدّد مشترك واحد فقط يطابق نوع المشترك المختار."
                    )
                )
