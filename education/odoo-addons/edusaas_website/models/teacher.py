from odoo import fields, models


class EdusaasTeacher(models.Model):
    _name = "edusaas.teacher"
    _inherit = [
        "edusaas.teacher",
        "website.published.mixin",
        "website.seo.metadata",
    ]

    brand_color = fields.Char(string="لون الموقع", default="#0f766e", help="لون بصيغة #RRGGBB")

    def _compute_website_url(self):
        super()._compute_website_url()
        for rec in self:
            rec.website_url = "/teacher/%s" % rec._edusaas_slug()

    def _edusaas_slug(self):
        self.ensure_one()
        ir_http = self.env["ir.http"]
        if hasattr(ir_http, "_slug"):
            return ir_http._slug(self)
        try:
            from odoo.addons.http_routing.models.ir_http import slug

            return slug(self)
        except Exception:
            return str(self.id)

    def _default_website_meta(self):
        res = super()._default_website_meta()
        title = self.name_ar or self.name
        desc = (self.bio_ar or self.bio or "").strip() or (
            "صفحة المدرّس %s على EduSaaS" % title
        )
        og = res["default_opengraph"]
        tw = res["default_twitter"]
        og["og:title"] = tw["twitter:title"] = title
        og["og:description"] = tw["twitter:description"] = desc
        if self.avatar:
            img = self.env["website"].image_url(self, "avatar")
            og["og:image"] = tw["twitter:image"] = img
        res["default_meta_description"] = desc
        return res
