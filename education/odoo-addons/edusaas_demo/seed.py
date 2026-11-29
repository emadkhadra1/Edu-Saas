"""بيانات تجريبية واقعية (مصرية) مع صور مولّدة. تُنشأ مرة واحدة عند التثبيت."""
import base64
import io
import random
from datetime import timedelta

from odoo import fields

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:  # pragma: no cover
    Image = None

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
PALETTE = ["#0f766e", "#1d4ed8", "#b45309", "#7c3aed", "#be123c", "#047857", "#0369a1", "#a21caf"]


def _rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def _b64(img):
    buf = io.BytesIO()
    img.convert("RGB").save(buf, "JPEG", quality=88)
    return base64.b64encode(buf.getvalue())


def _gradient(w, h, c1, c2):
    img = Image.new("RGB", (w, h), c1)
    px = img.load()
    a, b = _rgb(c1), _rgb(c2)
    for y in range(h):
        for x in range(w):
            t = (x / w + y / h) / 2
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
    return img


def avatar(color, female=False, seed=0):
    """صورة شخصية مرسومة: خلفية متدرجة + رأس وكتفين."""
    rnd = random.Random(seed)
    img = _gradient(400, 400, color, "#0b1220")
    d = ImageDraw.Draw(img)
    skin = rnd.choice(["#f1c9a5", "#e0ac84", "#c68b63", "#a9724b"])
    hair = rnd.choice(["#1f1a17", "#3b2a20", "#5a4030", "#222831"])
    cloth = rnd.choice(["#f8fafc", "#e2e8f0", "#cbd5e1", "#fde68a"])
    d.ellipse((70, 285, 330, 560), fill=cloth)  # الكتفان
    d.rectangle((172, 230, 228, 310), fill=skin)  # الرقبة
    if female:  # حجاب/شعر طويل خلف الوجه
        d.ellipse((105, 70, 295, 300), fill=rnd.choice(["#334155", "#7c2d12", "#4c1d95", "#14532d"]))
    else:
        d.ellipse((128, 60, 272, 200), fill=hair)
    d.ellipse((130, 90, 270, 260), fill=skin)  # الوجه
    if not female:
        d.pieslice((126, 78, 274, 210), 180, 360, fill=hair)
    d.ellipse((168, 160, 182, 174), fill="#1f2937")
    d.ellipse((218, 160, 232, 174), fill="#1f2937")
    d.arc((170, 190, 230, 232), 20, 160, fill="#7f1d1d", width=4)
    return _b64(img)


def banner(color1, color2, text="", sub="", w=1200, h=480):
    img = _gradient(w, h, color1, color2)
    d = ImageDraw.Draw(img, "RGBA")
    for i, (x, y, r) in enumerate([(w - 120, 80, 220), (150, h - 40, 160), (w // 2, -60, 130)]):
        d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, 22))
    if text and ImageFont:
        f1 = ImageFont.truetype(FONT, 76, layout_engine=ImageFont.Layout.RAQM)
        f2 = ImageFont.truetype(FONT, 38, layout_engine=ImageFont.Layout.RAQM)
        d.text((w - 70, h // 2 - 70), text, font=f1, fill="white", anchor="rm", direction="rtl", language="ar")
        if sub:
            d.text((w - 70, h // 2 + 30), sub, font=f2, fill=(255, 255, 255, 220), anchor="rm", direction="rtl", language="ar")
    return _b64(img)


def logo(color, letter_text):
    img = Image.new("RGB", (400, 400), "white")
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((20, 20, 380, 380), 70, fill=color)
    d.polygon([(200, 90), (320, 160), (200, 230), (80, 160)], fill="white")
    d.rectangle((120, 205, 280, 270), fill=(255, 255, 255))
    d.polygon([(200, 70), (200, 70)], fill="white")
    f = ImageFont.truetype(FONT, 56, layout_engine=ImageFont.Layout.RAQM)
    d.text((200, 330), letter_text, font=f, fill="white", anchor="mm", direction="rtl", language="ar")
    return _b64(img)


CENTERS = [
    ("Al Nour Center", "سنتر النور التعليمي", "القاهرة", "Cairo", "مدينة نصر", "pro"),
    ("Al Farouk Academy", "أكاديمية الفاروق", "الجيزة", "Giza", "الدقي", "professional"),
    ("Al Amal Center", "سنتر الأمل", "الإسكندرية", "Alexandria", "سموحة", "starter"),
]
CENTER_PLANS = {"pro": "professional"}

TEACHERS = [
    ("Mohamed Samir", "أ. محمد سمير", "Math", "الرياضيات", False, 0, "خبرة ١٥ سنة في تدريس الرياضيات للثانوية العامة. أسلوب مبسّط ومتابعة أسبوعية لكل طالب، وآلاف الطلاب حققوا الدرجات النهائية."),
    ("Heba Ali", "أ. هبة علي", "Arabic", "اللغة العربية", True, 0, "متخصصة في النحو والبلاغة والنصوص. بنذاكر بخرائط ذهنية وامتحانات دورية تثبّت المعلومة."),
    ("Khaled Mahmoud", "أ. خالد محمود", "Physics", "الفيزياء", False, 1, "مهندس ومدرّس فيزياء. بنفهّم القانون قبل ما نحفظه، مع حل مئات المسائل بنظام الثانوية العامة."),
    ("Mona Hassan", "أ. منى حسن", "English", "اللغة الإنجليزية", True, 1, "١٠ سنين خبرة في الإنجليزي لكل المراحل. تأسيس قوي في القواعد والمحادثة والكتابة."),
    ("Ahmed Fathy", "أ. أحمد فتحي", "Chemistry", "الكيمياء", False, 2, "الكيمياء بقت أسهل: شرح بالتجارب ومراجعات ليلة الامتحان ومتابعة بالواتساب."),
    ("Sara Adel", "أ. سارة عادل", "Biology", "الأحياء", True, None, "مدرّسة أحياء مستقلة. ملخصات ورسومات توضيحية وبنك أسئلة كبير للثانوية."),
]

GRADES = [("Grade 10", "الأول الثانوي"), ("Grade 11", "الثاني الثانوي"), ("Grade 12", "الثالث الثانوي")]
SCHEDULES = ["السبت والثلاثاء 5 م", "الأحد والأربعاء 6 م", "الاثنين والخميس 4 م", "الجمعة 11 ص", "السبت والاثنين 7 م"]
PRICES = [250, 300, 350, 400, 450]

S_NAMES = [("Youssef", "يوسف", False), ("Omar", "عمر", False), ("Mariam", "مريم", True), ("Nour", "نور", True),
           ("Ali", "علي", False), ("Salma", "سلمى", True), ("Hassan", "حسن", False), ("Farida", "فريدة", True),
           ("Karim", "كريم", False), ("Jana", "جنى", True), ("Mostafa", "مصطفى", False), ("Rawan", "روان", True),
           ("Ziad", "زياد", False), ("Habiba", "حبيبة", True), ("Tamer", "تامر", False), ("Dina", "دينا", True),
           ("Adham", "أدهم", False), ("Malak", "ملك", True), ("Seif", "سيف", False), ("Laila", "ليلى", True)]
FAMILIES = [("Ibrahim", "إبراهيم"), ("Saleh", "صالح"), ("Mansour", "منصور"), ("Gaber", "جابر"), ("Nasr", "نصر"), ("Zaki", "زكي")]


def run(env):
    if Image is None or env["edusaas.center"].search_count([("email", "like", "%@demo.edusaas")]):
        return
    rnd = random.Random(2026)
    now = fields.Datetime.now()
    today = fields.Date.context_today(env["edusaas.center"])

    # ---------- السناتر ----------
    centers = []
    for i, (en, ar, city_ar, city, area, plan) in enumerate(CENTERS):
        col = PALETTE[i * 2 % len(PALETTE)]
        centers.append(env["edusaas.center"].create({
            "name": en, "name_ar": ar, "email": "center%d@demo.edusaas" % (i + 1),
            "phone": "0111234567%d" % i, "city": city, "city_ar": city_ar,
            "plan": CENTER_PLANS.get(plan, plan), "status": "active",
            "description": "%s في %s: مدرّسون مميزون، قاعات مجهزة، متابعة أسبوعية لأولياء الأمور وتقارير شهرية بمستوى كل طالب. الحضور بالباركود والدفع إنستاباي أو فيزا أو كاش." % (ar, area),
            "logo": logo(col, ar.split()[0]),
            "brand_color": col, "is_published": True,
            "joined_at": today - timedelta(days=200 - i * 40),
            "instapay_address": "center%d@instapay" % (i + 1), "wallet_number": "0111234567%d" % i,
        }))

    # ---------- المعلمون ----------
    teachers = []
    for i, (en, ar, sub_en, sub_ar, female, cidx, bio) in enumerate(TEACHERS):
        col = PALETTE[i % len(PALETTE)]
        teachers.append(env["edusaas.teacher"].create({
            "name": en, "name_ar": ar, "email": "teacher%d@demo.edusaas" % (i + 1),
            "phone": "0101234567%d" % i, "subject": sub_en, "subject_ar": sub_ar,
            "plan": ["pro", "basic", "pro", "basic", "free", "pro"][i], "status": "active",
            "rating": round(rnd.uniform(4.4, 4.9), 1), "bio": bio, "bio_ar": bio,
            "city": ["القاهرة", "الجيزة", "الإسكندرية"][i % 3],
            "avatar": avatar(col, female, i), "cover_image": banner(col, "#0b1220"),
            "brand_color": col, "is_published": True,
            "center_id": centers[cidx].id if cidx is not None else False,
            "joined_at": today - timedelta(days=300 - i * 30),
            "instapay_address": "teacher%d@instapay" % (i + 1), "wallet_number": "0101234567%d" % i,
        }))

    # ---------- المجموعات ----------
    groups = []
    for t in teachers:
        for k, (g_en, g_ar) in enumerate(GRADES[:2 + (t.id % 2)]):
            groups.append(env["edusaas.group"].create({
                "name": "%s - %s" % (t.subject, g_en), "name_ar": "%s - %s" % (t.subject_ar, g_ar),
                "teacher_id": t.id, "subject": t.subject_ar, "grade": g_en, "grade_ar": g_ar,
                "price": rnd.choice(PRICES), "schedule": rnd.choice(SCHEDULES), "status": "active",
                "description": "مجموعة %s لطلاب %s: شرح + واجب أسبوعي + امتحان شهري." % (t.subject_ar, g_ar),
                "thumbnail": banner(PALETTE[(t.id + k) % len(PALETTE)], "#111827", t.subject_ar, g_ar, 600, 340),
            }))

    # ---------- أولياء الأمور والطلاب ----------
    parents = []
    for fe, fa in FAMILIES:
        parents.append(env["edusaas.parent"].create({
            "name": "Mr. " + fe, "name_ar": "أ. " + fa, "email": "parent_%s@demo.edusaas" % fe.lower(),
            "phone": "0121234%04d" % rnd.randint(0, 9999), "city": "القاهرة",
            "avatar": avatar(rnd.choice(PALETTE), False, 100 + len(parents)),
        }))
    students = []
    for i, (en, ar, female) in enumerate(S_NAMES):
        fam = FAMILIES[i % len(FAMILIES)]
        g_en, g_ar = GRADES[i % 3]
        t = teachers[i % len(teachers)]
        students.append(env["edusaas.student"].create({
            "name": "%s %s" % (en, fam[0]), "name_ar": "%s %s" % (ar, fam[1]),
            "email": "student%d@demo.edusaas" % (i + 1), "phone": "0151234%04d" % rnd.randint(0, 9999),
            "grade": g_en, "grade_ar": g_ar, "status": "active",
            "teacher_id": t.id, "center_id": t.center_id.id or False,
            "parent_id": parents[i % len(parents)].id, "city": "القاهرة",
            "parent_name": "أ. " + fam[1], "parent_phone": parents[i % len(parents)].phone,
            "avatar": avatar(PALETTE[i % len(PALETTE)], female, 200 + i),
            "joined_at": today - timedelta(days=rnd.randint(20, 160)),
        }))

    # ---------- التسجيل ----------
    for s in students:
        mine = [g for g in groups if g.grade_ar == s.grade_ar]
        for g in rnd.sample(mine, min(2, len(mine))):
            env["edusaas.enrollment"].create({
                "student_id": s.id, "group_id": g.id, "teacher_id": g.teacher_id.id,
                "subject": g.subject, "status": "active",
                "enrolled_at": today - timedelta(days=rnd.randint(10, 120)),
            })

    # ---------- الدروس والامتحانات والنتائج ----------
    exams = []
    for g in groups:
        for n in range(3):
            exam = env["edusaas.exam"].create({
                "name": "%s - امتحان %d" % (g.name, n + 1), "title_ar": "امتحان %s رقم %d" % (g.subject, n + 1),
                "subject": g.subject, "teacher_id": g.teacher_id.id, "group_id": g.id,
                "exam_type": "mcq", "questions_count": 20, "duration": 45, "total_marks": 50,
                "status": "closed", "scheduled_at": now - timedelta(days=60 - n * 20),
            })
            exams.append(exam)
            for s in g.enrollment_ids.student_id:
                level = rnd.random()
                score = round(50 * (0.45 + 0.5 * level + rnd.uniform(-0.05, 0.05) + n * 0.02), 1)
                env["edusaas.exam.result"].create({
                    "exam_id": exam.id, "student_id": s.id, "score": min(score, 50),
                    "submitted_at": exam.scheduled_at, "time_taken": rnd.randint(25, 45),
                })
        env["edusaas.lesson"].create({
            "name": "%s - Lesson 1" % g.name, "title_ar": "الدرس الأول: مقدمة %s" % g.subject,
            "subject": g.subject, "teacher_id": g.teacher_id.id, "group_id": g.id,
            "lesson_type": env["edusaas.lesson"]._fields["lesson_type"].selection[0][0],
            "duration": 45, "description": "شرح تفصيلي مع أمثلة محلولة.", "status": "published"
            if "published" in dict(env["edusaas.lesson"]._fields["status"].selection) else
            env["edusaas.lesson"]._fields["status"].selection[0][0],
            "thumbnail": banner(PALETTE[g.id % len(PALETTE)], "#111827", g.subject, "الدرس الأول", 600, 340),
        })
        env["edusaas.assignment"].create({
            "name": "%s HW1" % g.name, "title_ar": "واجب الأسبوع - %s" % g.subject,
            "teacher_id": g.teacher_id.id, "group_id": g.id, "subject": g.subject,
            "description": "حل التمارين من ١ إلى ١٠.", "due_date": today + timedelta(days=5),
            "status": "active", "max_score": 20,
        })

    # ---------- حصص أونلاين ----------
    for g in groups[:8]:
        env["edusaas.live.session"].create({
            "name": "%s - Live" % g.name, "title_ar": "حصة مباشرة: مراجعة %s" % g.subject,
            "teacher_id": g.teacher_id.id, "group_id": g.id, "subject": g.subject,
            "status": "scheduled", "scheduled_at": now + timedelta(days=rnd.randint(1, 6), hours=rnd.randint(1, 8)),
            "duration": 90, "max_attendees": 100, "platform": "jitsi" if "jitsi" in dict(env["edusaas.live.session"]._fields["platform"].selection) else "built_in",
        })

    # ---------- الحضور ----------
    for s in students:
        for d in range(14):
            day = today - timedelta(days=d)
            if day.weekday() == 4 or rnd.random() < 0.15:
                continue
            env["edusaas.attendance"].create({
                "student_id": s.id, "center_id": s.center_id.id or False,
                "check_in": fields.Datetime.to_datetime(day) + timedelta(hours=16, minutes=rnd.randint(0, 40)),
                "date": day, "state": "allowed", "method": "scan",
            })

    # ---------- المدفوعات ----------
    methods = ["instapay", "vodafone_cash", "card", "cash", "fawry"]
    for s in students:
        for en in s.enrollment_ids:
            for back in (1, 0):
                month = (today.replace(day=1) - timedelta(days=30 * back)).strftime("%Y-%m")
                paid = back == 1 or rnd.random() < 0.6
                m = rnd.choice(methods)
                vals = {
                    "student_id": s.id, "group_id": en.group_id.id, "teacher_id": en.teacher_id.id,
                    "center_id": s.center_id.id or False, "amount": en.group_id.price,
                    "method": m, "month": month, "status": "pending",
                }
                if m == "instapay":
                    vals["transfer_reference"] = "IP%08d" % rnd.randint(0, 99999999)
                p = env["edusaas.payment"].create(vals)
                if paid:
                    try:
                        if m == "instapay":
                            p.action_verify_transfer()
                        elif m == "cash":
                            p.action_collect_cash()
                        else:
                            p.action_mark_paid()
                    except Exception:  # لا نوقف التثبيت بسبب حالة واحدة
                        pass

    # ---------- شارات وملخصات ----------
    try:
        env["edusaas.student"].search([])._compute_performance()
        env["edusaas.badge"]._cron_award_badges()
    except Exception:
        pass
    try:
        env["edusaas.briefing"]._cron_weekly_briefings()
    except Exception:
        pass
