import re
from datetime import timedelta

from odoo import fields, http
from odoo.http import request
from odoo.addons.website.models.ir_http import sitemap_qs2dom

PHONE_RE = re.compile(r"^(\+?20|0)?1[0125]\d{8}$")
COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")


def sitemap_teachers(env, rule, qs):
    Teacher = env["edusaas.teacher"]
    dom = [("is_published", "=", True)]
    dom += sitemap_qs2dom(qs, "/teacher", Teacher._rec_name)
    for teacher in Teacher.search(dom):
        loc = "/teacher/%s" % teacher._edusaas_slug()
        if not qs or qs.lower() in loc.lower():
            yield {"loc": loc}


def sitemap_centers(env, rule, qs):
    Center = env["edusaas.center"]
    dom = [("is_published", "=", True)]
    dom += sitemap_qs2dom(qs, "/center", Center._rec_name)
    for center in Center.search(dom):
        loc = "/center/%s" % center._edusaas_slug()
        if not qs or qs.lower() in loc.lower():
            yield {"loc": loc}


def _wa_number(phone):
    digits = "".join(c for c in (phone or "") if c.isdigit())
    if digits.startswith("0"):
        digits = "20" + digits[1:]
    return digits


def _color(record):
    c = record.brand_color or ""
    return c if COLOR_RE.match(c) else "#0f766e"


class EdusaasWebsite(http.Controller):
    def _remember_source(self, kw):
        src = (kw.get("src") or "")[:40]
        if src and all(c.isalnum() or c in "-_" for c in src):
            request.session["edusaas_src"] = src

    def _can_view(self, record):
        return record.is_published or request.env.user.has_group("edusaas.group_edusaas_user")

    @http.route("/edu", type="http", auth="public", website=True, sitemap=True)
    def edu_home(self, **kw):
        self._remember_source(kw)
        env = request.env
        pub = [("is_published", "=", True)]
        return request.render("edusaas_website.edu_home", {
            "teachers": env["edusaas.teacher"].search(pub, order="rating desc", limit=6),
            "centers": env["edusaas.center"].search(pub, order="name", limit=6),
            "t_count": env["edusaas.teacher"].search_count(pub),
            "c_count": env["edusaas.center"].search_count(pub),
            "s_count": env["edusaas.student"].sudo().search_count([]),
            # only demo students may appear on the public page; real students fall back to the static mock
            "hero_student": env["edusaas.student"].sudo().search([("avatar", "!=", False), ("email", "=like", "%@demo.edusaas")], limit=1),
            "wa": _wa_number(env["ir.config_parameter"].sudo().get_param("edusaas_website.contact_phone")),
            "sent": kw.get("sent"),
        })

    @http.route(["/teachers", "/teachers/page/<int:page>"], type="http", auth="public", website=True, sitemap=True)
    def teachers_list(self, page=1, q="", subject="", **kw):
        self._remember_source(kw)
        Teacher = request.env["edusaas.teacher"]
        base = [("is_published", "=", True)]
        subjects = sorted({t.subject_ar or t.subject for t in Teacher.search(base) if (t.subject_ar or t.subject)})
        dom = list(base)
        if q:
            dom += ["|", "|", ("name", "ilike", q), ("name_ar", "ilike", q), ("subject_ar", "ilike", q)]
        if subject:
            dom += [("subject_ar", "=", subject)]
        teachers = Teacher.search(dom, order="rating desc, name")
        return request.render("edusaas_website.teachers_list", {
            "teachers": teachers, "q": q, "subject": subject, "subjects": subjects})

    @http.route(["/centers", "/centers/page/<int:page>"], type="http", auth="public", website=True, sitemap=True)
    def centers_list(self, page=1, q="", **kw):
        self._remember_source(kw)
        dom = [("is_published", "=", True)]
        if q:
            dom += ["|", ("name", "ilike", q), ("name_ar", "ilike", q)]
        centers = request.env["edusaas.center"].search(dom, order="name")
        return request.render("edusaas_website.centers_list", {"centers": centers, "q": q})

    @http.route(['/teacher/<model("edusaas.teacher"):teacher>'], type="http", auth="public", website=True, sitemap=sitemap_teachers)
    def teacher_detail(self, teacher, sent=None, **kw):
        self._remember_source(kw)
        if not self._can_view(teacher):
            return request.not_found()
        sessions = request.env["edusaas.live.session"].sudo().search(
            [("teacher_id", "=", teacher.id), ("status", "!=", "ended"), ("scheduled_at", ">=", fields.Datetime.now() - timedelta(hours=2))],
            order="scheduled_at", limit=5,
        ) if "edusaas.live.session" in request.env else []
        groups = teacher.group_ids.filtered(lambda g: g.status == "active") if "status" in teacher.group_ids._fields else teacher.group_ids
        return request.render("edusaas_website.teacher_detail", {
            "teacher": teacher, "main_object": teacher, "groups": groups, "sessions": sessions,
            "color": _color(teacher), "wa": _wa_number(teacher.phone), "sent": sent,
            "students_count": len(teacher.sudo().student_ids),
        })

    @http.route(['/center/<model("edusaas.center"):center>'], type="http", auth="public", website=True, sitemap=sitemap_centers)
    def center_detail(self, center, sent=None, **kw):
        self._remember_source(kw)
        if not self._can_view(center):
            return request.not_found()
        teachers = center.teacher_ids.filtered("is_published")
        return request.render("edusaas_website.center_detail", {
            "center": center, "main_object": center, "teachers": teachers,
            "color": _color(center), "wa": _wa_number(center.phone), "sent": sent,
        })

    @http.route("/edusaas/inquiry", type="http", auth="public", website=True, methods=["POST"], csrf=True)
    def inquiry(self, name="", phone="", grade="", message="", teacher_id=None, center_id=None, website_url_hp="", **kw):
        back = request.httprequest.referrer or "/"
        if website_url_hp:  # حقل مصيدة للروبوتات
            return request.redirect(back)
        name, phone = (name or "").strip()[:80], "".join((phone or "").split())
        if not name or not PHONE_RE.match(phone):
            sep = "&" if "?" in back else "?"
            return request.redirect(back.split("#")[0] + sep + "sent=invalid#contact")
        Inquiry = request.env["edusaas.inquiry"].sudo()
        # حد أقصى بسيط ضد الإغراق: ٥ استفسارات لنفس الرقم يوميًا
        if Inquiry.search_count([("phone", "=", phone), ("create_date", ">=", fields.Datetime.now() - timedelta(days=1))]) >= 5:
            return request.redirect(back.split("#")[0].split("?")[0] + "?sent=1#contact")
        vals = {"source": request.session.get("edusaas_src") or False, "name": name, "phone": phone, "grade": (grade or "")[:60], "message": (message or "")[:1000]}
        if teacher_id and str(teacher_id).isdigit():
            t = request.env["edusaas.teacher"].sudo().browse(int(teacher_id)).exists()
            if t and t.is_published:
                vals["teacher_id"] = t.id
                vals["center_id"] = t.center_id.id
        if center_id and str(center_id).isdigit() and "center_id" not in vals:
            c = request.env["edusaas.center"].sudo().browse(int(center_id)).exists()
            if c and c.is_published:
                vals["center_id"] = c.id
        Inquiry.create(vals)
        return request.redirect(back.split("#")[0].split("?")[0] + "?sent=1#contact")
