from markupsafe import escape

from odoo import _, fields, http
from odoo.http import request

PAGE = """<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title>
<style>body{font-family:system-ui,Tahoma,sans-serif;background:#f4f6f8;margin:0;display:grid;place-items:center;min-height:100vh}
.c{background:#fff;padding:32px;border-radius:14px;max-width:420px;text-align:center;box-shadow:0 2px 12px #0001}
h1{font-size:20px;margin:0 0 10px}p{color:#555;line-height:1.7;margin:0}</style></head>
<body><div class="c"><h1>%s</h1><p>%s</p></div></body></html>"""


def _page(title, msg, status=200):
    return request.make_response(
        PAGE % (escape(title), escape(title), escape(msg)),
        headers=[("Content-Type", "text/html; charset=utf-8"), ("Cache-Control", "no-store")],
        status=status,
    )


class EdusaasLive(http.Controller):
    @http.route("/edusaas/live/<int:session_id>/join/<string:token>", type="http", auth="public", methods=["GET"], sitemap=False)
    def join(self, session_id, token, **kw):
        env = request.env
        # بحث بالمفتاح فقط، وأي فشل برسالة موحّدة حتى لا نكشف وجود طالب أو حصة
        student = env["edusaas.student"].sudo().search([("live_token", "=", token)], limit=1) if len(token) >= 16 else env["edusaas.student"]
        session = env["edusaas.live.session"].sudo().browse(session_id).exists()
        if not student or not session:
            return _page(_("الرابط غير صالح"), _("تأكد من الرابط الذي أرسله لك المعلم أو تواصل مع السنتر."), 404)

        Attendance = env["edusaas.live.attendance"].sudo()

        def deny(reason, title=_("لا يمكن الدخول")):
            Attendance.create({"session_id": session.id, "student_id": student.id, "state": "blocked", "reason": reason})
            return _page(title, reason, 403)

        if session.group_id:
            enrolled = env["edusaas.enrollment"].sudo().search_count(
                [("group_id", "=", session.group_id.id), ("student_id", "=", student.id), ("status", "=", "active")]
            )
            if not enrolled:
                return deny(_("أنت غير مشترك في هذه المجموعة."))

        if session.status == "ended":
            return deny(_("هذه الحصة انتهت."), _("الحصة انتهت"))

        start, end = session._entry_window()
        now = fields.Datetime.now()
        if now < start:
            return _page(_("الحصة لم تبدأ بعد"), _("يفتح الدخول قبل الموعد بـ ١٥ دقيقة. جرّب الرابط وقتها."), 200)
        if now > end:
            return deny(_("انتهى وقت الدخول لهذه الحصة."), _("انتهى وقت الدخول"))

        info = {}
        reason = env["edusaas.attendance"].sudo()._block_reason(student, info)
        if reason:
            return deny(reason)

        url = session._meeting_destination(student=student)
        if not url:
            return _page(_("الحصة غير جاهزة"), _("لم يضبط المعلم رابط الحصة بعد، حاول بعد قليل."), 200)

        if not Attendance.search_count([("session_id", "=", session.id), ("student_id", "=", student.id), ("state", "=", "allowed")]):
            Attendance.create({"session_id": session.id, "student_id": student.id, "state": "allowed"})
            session.attendees_count = session.live_attendance_count
        return request.redirect(url, local=False)
