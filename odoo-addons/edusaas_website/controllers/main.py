from odoo import http
from odoo.http import request
from odoo.addons.website.models.ir_http import sitemap_qs2dom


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


class EdusaasWebsite(http.Controller):

    @http.route(
        ["/teachers", "/teachers/page/<int:page>"],
        type="http",
        auth="public",
        website=True,
        sitemap=True,
    )
    def teachers_list(self, page=1, **kw):
        Teacher = request.env["edusaas.teacher"]
        teachers = Teacher.search([("is_published", "=", True)], order="name")
        return request.render(
            "edusaas_website.teachers_list",
            {"teachers": teachers},
        )

    @http.route(
        ['/teacher/<model("edusaas.teacher"):teacher>'],
        type="http",
        auth="public",
        website=True,
        sitemap=sitemap_teachers,
    )
    def teacher_detail(self, teacher, **kw):
        if not self._can_view(teacher):
            return request.not_found()
        values = {
            "teacher": teacher,
            "main_object": teacher,
        }
        return request.render("edusaas_website.teacher_detail", values)

    @http.route(
        ["/centers", "/centers/page/<int:page>"],
        type="http",
        auth="public",
        website=True,
        sitemap=True,
    )
    def centers_list(self, page=1, **kw):
        Center = request.env["edusaas.center"]
        centers = Center.search([("is_published", "=", True)], order="name")
        return request.render(
            "edusaas_website.centers_list",
            {"centers": centers},
        )

    @http.route(
        ['/center/<model("edusaas.center"):center>'],
        type="http",
        auth="public",
        website=True,
        sitemap=sitemap_centers,
    )
    def center_detail(self, center, **kw):
        if not self._can_view(center):
            return request.not_found()
        values = {
            "center": center,
            "main_object": center,
        }
        return request.render("edusaas_website.center_detail", values)

    def _can_view(self, record):
        if record.is_published:
            return True
        return request.env.user.has_group("edusaas.group_edusaas_user")
