from . import models, controllers


def post_init_hook(env):
    """يولّد رابط وصول شخصي لكل طالب موجود قبل تثبيت الوحدة."""
    env["edusaas.student"].search([("live_token", "=", False)])._assign_live_tokens()
