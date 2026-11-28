from datetime import timedelta

from odoo import _, api, fields, models

DUPLICATE_WINDOW_MINUTES = 5


class EdusaasAttendance(models.Model):
    _name = "edusaas.attendance"
    _description = "سجل حضور الطالب"
    _order = "check_in desc, id desc"

    student_id = fields.Many2one(
        "edusaas.student", string="الطالب", required=True, ondelete="cascade", index=True
    )
    center_id = fields.Many2one(
        "edusaas.center",
        string="السنتر",
        related="student_id.center_id",
        store=True,
        readonly=True,
    )
    check_in = fields.Datetime(
        string="وقت الدخول", required=True, default=fields.Datetime.now
    )
    date = fields.Date(
        string="اليوم", compute="_compute_date", store=True, index=True
    )
    state = fields.Selection(
        [("allowed", "تم الدخول"), ("blocked", "مرفوض")],
        string="النتيجة",
        default="allowed",
        required=True,
    )
    reason = fields.Char(string="السبب")
    method = fields.Selection(
        [("scan", "باركود"), ("manual", "يدوي")],
        string="الطريقة",
        default="manual",
    )
    scanned_by = fields.Many2one(
        "res.users", string="المسجّل", default=lambda self: self.env.user
    )

    @api.depends("check_in")
    def _compute_date(self):
        for rec in self:
            rec.date = (
                fields.Datetime.context_timestamp(rec, rec.check_in).date()
                if rec.check_in
                else False
            )

    # ------------------------------------------------------------------
    @api.model
    def scan(self, barcode):
        """نقطة الدخول الوحيدة للبوابة. ترجع قاموسًا جاهزًا للعرض.

        status: allowed | blocked | duplicate | unknown
        """
        barcode = (barcode or "").strip()
        if not barcode:
            return {"status": "unknown", "message": _("لم يتم قراءة الباركود.")}

        student = self.env["edusaas.student"].search(
            [("barcode", "=", barcode)], limit=1
        )
        if not student:
            return {"status": "unknown", "message": _("باركود غير معروف.")}

        info = {
            "student": student.name,
            "grade": student.grade_ar or student.grade or "",
            "photo": "/web/image/edusaas.student/%s/avatar/256x256" % student.id,
            "warnings": [],
        }

        # تكرار المسح خلال دقائق قليلة لا يُسجَّل مرة ثانية
        since = fields.Datetime.now() - timedelta(minutes=DUPLICATE_WINDOW_MINUTES)
        if self.search_count(
            [
                ("student_id", "=", student.id),
                ("state", "=", "allowed"),
                ("check_in", ">=", since),
            ]
        ):
            return dict(info, status="duplicate", message=_("تم تسجيل دخوله من قبل."))

        reason = self._block_reason(student, info)
        if reason:
            self.create(
                {"student_id": student.id, "state": "blocked", "reason": reason, "method": "scan"}
            )
            return dict(info, status="blocked", message=reason)

        self.create({"student_id": student.id, "state": "allowed", "method": "scan"})
        return dict(info, status="allowed", message=_("تفضّل بالدخول"))

    @api.model
    def _block_reason(self, student, info):
        """يرجع سبب المنع، أو False. ويضيف تحذيرات غير مانعة إلى info."""
        if student.status != "active":
            return _("الطالب غير نشط أو موقوف.")

        if "edusaas.payment" in self.env:
            payments = self.env["edusaas.payment"]
            overdue = payments.search_count(
                [("student_id", "=", student.id), ("status", "=", "overdue")]
            )
            if overdue:
                if student.center_id.block_unpaid_entry:
                    return _("عليه مدفوعات متأخرة — يرجى التوجه للحسابات.")
                info["warnings"].append(_("عليه مدفوعات متأخرة."))
            elif payments.search_count(
                [("student_id", "=", student.id), ("status", "=", "pending")]
            ):
                info["warnings"].append(_("لديه مدفوعات قيد الانتظار."))
        return False
