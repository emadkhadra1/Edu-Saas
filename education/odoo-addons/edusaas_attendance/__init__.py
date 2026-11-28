from . import models
from . import controllers


def post_init_hook(env):
    """يولّد باركود للطلاب الموجودين قبل تثبيت الوحدة."""
    students = env["edusaas.student"].search([("barcode", "=", False)])
    students._assign_barcodes()
