import logging

import requests

from odoo import api, fields, models
from odoo.exceptions import UserError

_logger = logging.getLogger(__name__)

GRAPH_BASE = "https://graph.facebook.com"
REQUEST_TIMEOUT = 30


class EdusaasSocialPost(models.Model):
    _name = "edusaas.social.post"
    _description = "منشور تسويقي"
    _inherit = ["mail.thread", "mail.activity.mixin"]
    _order = "scheduled_date desc, id desc"

    name = fields.Char(string="العنوان", required=True, tracking=True)
    message = fields.Text(string="نص المنشور", required=True)
    image = fields.Image(string="الصورة")
    image_url = fields.Char(
        string="رابط الصورة العام (URL)",
        help="إنستجرام يتطلّب رابط صورة عام يمكن الوصول إليه من الإنترنت.",
    )
    link_url = fields.Char(string="الرابط المرفق")
    campaign_id = fields.Many2one("edusaas.campaign", string="الحملة", ondelete="set null")
    source_code = fields.Char(
        string="كود التتبّع", copy=False,
        help="يُضاف للرابط كـ ?src= لنعرف أي منشور جاب كل استفسار.",
    )
    pillar = fields.Selection(
        [("pain", "ألم السنتر"), ("product", "المنتج في ثانية"), ("tips", "نصائح"), ("inside", "من داخل المنصة")],
        string="المحور",
    )
    is_api = fields.Boolean(related="account_id.is_api")
    leads_count = fields.Integer(string="الاستفسارات", compute="_compute_leads_count")

    account_id = fields.Many2one(
        "edusaas.social.account",
        string="الحساب",
        required=True,
        ondelete="restrict",
        tracking=True,
    )
    platform = fields.Selection(
        related="account_id.platform", string="المنصّة", store=True
    )
    teacher_id = fields.Many2one(
        "edusaas.teacher", string="المدرّس", ondelete="set null"
    )
    center_id = fields.Many2one(
        "edusaas.center", string="السنتر", ondelete="set null"
    )

    scheduled_date = fields.Datetime(string="موعد النشر")
    posted_date = fields.Datetime(string="تاريخ النشر الفعلي", readonly=True)
    external_post_id = fields.Char(string="معرّف المنشور الخارجي", readonly=True)
    error_message = fields.Text(string="رسالة الخطأ", readonly=True)

    state = fields.Selection(
        [
            ("draft", "مسودّة"),
            ("scheduled", "مجدول"),
            ("due", "حان وقت النشر اليدوي"),
            ("posted", "تم النشر"),
            ("failed", "فشل"),
        ],
        string="الحالة",
        default="draft",
        required=True,
        tracking=True,
    )

    def action_schedule(self):
        for rec in self:
            if not rec.scheduled_date:
                raise UserError("يرجى تحديد موعد النشر قبل الجدولة.")
            rec.write({"state": "scheduled", "error_message": False})

    def action_reset_draft(self):
        self.write({"state": "draft", "error_message": False})

    def action_post_now(self):
        for rec in self:
            if not rec.is_api:
                raise UserError("هذه المنصّة تُنشر يدويًا: انسخ النص وانشره، ثم اضغط «تم النشر».")
            rec._publish()
        return True

    def action_mark_posted(self):
        self.write({"state": "posted", "posted_date": fields.Datetime.now(), "error_message": False})

    def action_copy_link(self):
        """يجهّز كود التتبّع ويضيفه للرابط."""
        for rec in self:
            if not rec.source_code:
                rec.source_code = "p%s" % rec.id
            base = (rec.link_url or "").split("?")[0] or rec._default_link()
            rec.link_url = "%s?src=%s" % (base, rec.source_code)

    def _default_link(self):
        base = self.env["ir.config_parameter"].sudo().get_param("web.base.url", "").rstrip("/")
        return base + "/edu"

    def _compute_leads_count(self):
        Inquiry = self.env["edusaas.inquiry"].sudo()
        for rec in self:
            rec.leads_count = Inquiry.search_count([("source", "=", rec.source_code)]) if rec.source_code else 0

    def action_view_leads(self):
        self.ensure_one()
        return {
            "type": "ir.actions.act_window", "name": "استفسارات هذا المنشور",
            "res_model": "edusaas.inquiry", "view_mode": "list,form",
            "domain": [("source", "=", self.source_code or "-")],
        }

    def action_ai_write(self):
        """يكتب نص المنشور بالذكاء الاصطناعي من العنوان والمحور."""
        self.ensure_one()
        service = self.env["edusaas.ai.service"] if "edusaas.ai.service" in self.env else None
        if service is None:
            raise UserError("موديول الذكاء الاصطناعي غير مثبّت.")
        platform = dict(self._fields["platform"]._description_selection(self.env)).get(self.platform, "")
        pillar = dict(self._fields["pillar"]._description_selection(self.env)).get(self.pillar, "عام")
        system = (
            "أنت كاتب محتوى تسويقي مصري لمنصة EduSaaS التي تدير السناتر التعليمية والمدرّسين: "
            "حضور بالباركود، مدفوعات (إنستاباي وفيزا وكاش)، تقارير لأولياء الأمور، حصص أونلاين. "
            "اكتب بالعامية المصرية البسيطة، قصير وواضح، بدون مبالغة، وبدون اختراع أرقام أو آراء عملاء أو أسعار. "
            "اختم بنداء واحد: احجز عرضًا مجانيًا. بدون هاشتاجات كتيرة (٣ بحد أقصى)."
        )
        user = "اكتب منشورًا لمنصة %s. المحور: %s. الفكرة: %s." % (platform, pillar, self.name)
        text = service.complete("other", system, user, tier="fast", max_tokens=500)
        if text:
            self.message = text.strip()
        return True

    @api.model
    def _cron_publish_due(self):
        now = fields.Datetime.now()
        due = self.search(
            [
                ("state", "=", "scheduled"),
                ("scheduled_date", "!=", False),
                ("scheduled_date", "<=", now),
            ]
        )
        for rec in due:
            if not rec.is_api:
                rec.write({"state": "due"})
                rec.activity_schedule(
                    "mail.mail_activity_data_todo", summary="انشر المنشور يدويًا على %s" % rec.account_id.name,
                    user_id=rec.create_uid.id,
                )
                continue
            try:
                rec._publish()
                self.env.cr.commit()
            except Exception as exc:  # noqa: BLE001 - cron must not abort on one post
                self.env.cr.rollback()
                _logger.exception("فشل نشر المنشور %s", rec.id)
                rec.write({"state": "failed", "error_message": str(exc)})
                self.env.cr.commit()

    def _publish(self):
        self.ensure_one()
        account = self.account_id
        if not account.access_token:
            raise UserError("لا يوجد رمز وصول (Access Token) لهذا الحساب.")
        try:
            if account.platform == "facebook":
                external_id = self._publish_facebook(account)
            elif account.platform == "instagram":
                external_id = self._publish_instagram(account)
            else:
                raise UserError("منصّة غير مدعومة.")
        except UserError:
            raise
        except requests.RequestException as exc:
            raise UserError("تعذّر الاتصال بخدمة Meta: %s" % exc) from exc
        self.write(
            {
                "state": "posted",
                "external_post_id": external_id,
                "posted_date": fields.Datetime.now(),
                "error_message": False,
            }
        )
        return True

    def _graph_url(self, account, path):
        version = (account.api_version or "v21.0").strip("/")
        return "%s/%s/%s" % (GRAPH_BASE, version, path.lstrip("/"))

    def _check_graph_response(self, response):
        try:
            payload = response.json()
        except ValueError:
            response.raise_for_status()
            raise UserError("استجابة غير متوقعة من Meta.")
        if response.status_code >= 400 or "error" in payload:
            err = payload.get("error", {})
            message = err.get("message") or "خطأ غير معروف من Meta."
            raise UserError("رفضت Meta الطلب: %s" % message)
        return payload

    def _publish_facebook(self, account):
        if not account.page_id:
            raise UserError("يجب تحديد معرّف صفحة فيسبوك (Page ID).")
        token = account.access_token
        if self.image_url:
            url = self._graph_url(account, "%s/photos" % account.page_id)
            data = {
                "url": self.image_url,
                "caption": self.message,
                "access_token": token,
            }
        else:
            url = self._graph_url(account, "%s/feed" % account.page_id)
            data = {"message": self.message, "access_token": token}
            if self.link_url:
                data["link"] = self.link_url
        response = requests.post(url, data=data, timeout=REQUEST_TIMEOUT)
        payload = self._check_graph_response(response)
        return payload.get("post_id") or payload.get("id")

    def _publish_instagram(self, account):
        if not account.ig_user_id:
            raise UserError("يجب تحديد معرّف حساب إنستجرام للأعمال (IG User ID).")
        if not self.image_url:
            raise UserError(
                "إنستجرام يتطلّب رابط صورة عام (URL) — يرجى إضافته."
            )
        token = account.access_token
        caption = self.message
        if self.link_url:
            caption = "%s\n%s" % (caption, self.link_url)
        create_url = self._graph_url(account, "%s/media" % account.ig_user_id)
        create_resp = requests.post(
            create_url,
            data={
                "image_url": self.image_url,
                "caption": caption,
                "access_token": token,
            },
            timeout=REQUEST_TIMEOUT,
        )
        creation = self._check_graph_response(create_resp)
        creation_id = creation.get("id")
        if not creation_id:
            raise UserError("تعذّر إنشاء حاوية الوسائط على إنستجرام.")
        publish_url = self._graph_url(
            account, "%s/media_publish" % account.ig_user_id
        )
        publish_resp = requests.post(
            publish_url,
            data={"creation_id": creation_id, "access_token": token},
            timeout=REQUEST_TIMEOUT,
        )
        published = self._check_graph_response(publish_resp)
        return published.get("id")
