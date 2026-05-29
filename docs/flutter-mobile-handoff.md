# EduSaaS — مرجع تسليم تطبيق الموبايل (فلاتر / Flutter)

> **الغرض من المستند:** تسليم كامل لفريق فلاتر لبناء تطبيق الموبايل (الطالب + المدرّس)
> فوق نفس الـ Backend/API الحالي لمنصة EduSaaS — من غير الحاجة لإعادة بناء المنطق الخلفي.
>
> **النطاق المتفق عليه (النسخة الأولى):** تطبيق **الطالب** (تجربة موبايل-فيرست) + لوحة **مدرّس** مبسّطة.
> الأجزاء الإدارية (إدارة المنصة/الطلاب/المدرسين/المراكز) موجودة بالفعل كـ Web ولا يُعاد بناؤها في الموبايل —
> راجع قسم [المراجع والموديولات الحالية](#10-المراجع-والموديولات-الحالية).

---

## 0. الفكرة في سطر

تطبيق موبايل عربي (RTL) بستايل **Classplus / Teachmint**، بيتكلم مع API جاهز (REST + OpenAPI)،
العملة **جنيه مصري (EGP)**، والواجهة **عربي بالكامل**.

---

## 1. كيف تتصل بالـ API

| البند | القيمة |
|------|--------|
| **بروتوكول** | REST / JSON |
| **مسار الأساس (Base path)** | `/api` |
| **Base URL (تطوير / Dev)** | `https://130944d7-88d4-4bb0-a949-45b61ae9dc23-00-30bitl4pubu0c.worf.replit.dev/api` |
| **Base URL (إنتاج / Prod)** | `https://<production-domain>/api` (بعد النشر) |
| **CORS** | مفعّل بالكامل (`cors()`) — وتطبيق الموبايل أصلًا لا يتأثر بـ CORS |
| **Content-Type** | `application/json` |
| **مصدر الحقيقة للعقد (Source of truth)** | `lib/api-spec/openapi.yaml` (OpenAPI 3.1) |
| **فحص الصحة (Health check)** | `GET /api/healthz` → `{ "status": "ok" }` |

> ⚠️ **مهم:** الـ Base URL الخاص بالتطوير مؤقّت ويتغيّر. اجعل الـ Base URL **قابلًا للتهيئة**
> (مثلًا عبر `--dart-define=API_BASE_URL=...`) ولا تكتبه ثابتًا داخل الكود.

### توليد كود فلاتر من OpenAPI (موصى به)
الـ API موصوف بملف OpenAPI واحد، فبدل الكتابة اليدوية للموديلز استخدم مولّد:
- **`openapi-generator`** (generator: `dart-dio` أو `dart`)، أو
- حزمة **`swagger_dart_code_generator`** + `dio` + `retrofit`.

```bash
# مثال بـ openapi-generator
openapi-generator generate \
  -i lib/api-spec/openapi.yaml \
  -g dart-dio \
  -o packages/edusaas_api
```

> ملف `openapi.yaml` كامل ومحدّث، فالموديلز والـ enums كلها هتتولّد أوتوماتيك = أقل أخطاء.

---

## 2. حالة الـ API (اقرأ بعناية — مهم جدًا)

| الموضوع | الحالة الآن | المطلوب للإنتاج |
|--------|-------------|------------------|
| **البيانات** | بيانات تجريبية في الذاكرة (in-memory demo)، تتصفّر عند إعادة التشغيل | ربط قاعدة بيانات حقيقية (PostgreSQL + Drizzle جاهزة في `lib/db`) |
| **المصادقة (Auth)** | **لا يوجد** auth حاليًا — كل الـ endpoints مفتوحة | تنفيذ Auth (انظر العقد المقترح بالأسفل) |
| **الفلترة حسب المستخدم** | عبر query params (مثل `teacherId`, `studentId`) | تُشتق من التوكن بعد تفعيل الـ Auth |
| **الدفع** | أرقام تجريبية فقط | بوابات مصرية (Fawry / InstaPay / محافظ) — انظر §9 |
| **الإشعارات Push** | غير منفّذة | FCM / APNs — انظر §9 |

### عقد المصادقة المقترح (لم يُنفّذ بعد — جهّزه مع الـ Backend)
لتطبيق موبايل حقيقي ستحتاج هذه الـ endpoints (مقترحة، غير موجودة الآن):

```
POST /api/auth/login       { email, password }              → { token, user }
POST /api/auth/refresh     { refreshToken }                 → { token }
GET  /api/auth/me          (Authorization: Bearer <token>)  → { user }
POST /api/auth/logout
```
- التوكن المقترح: **JWT** يحمل `userId` + `role` (`student` | `teacher` | `center` | `admin`).
- بعد التفعيل: أرسل `Authorization: Bearer <token>` في كل الطلبات، وستُشتق هوية المستخدم
  من التوكن بدل تمرير `teacherId`/`studentId` يدويًا.

> **توصية للتسليم:** اتفق مع فريق الـ Backend على هذا العقد أولًا قبل بناء شاشات الدخول في فلاتر،
> وفي وضع التطوير الحالي يمكن لفريق فلاتر استخدام `userId`/`teacherId` ثابت للاختبار.

---

## 3. مرجع الـ Endpoints الكامل

كل المسارات مسبوقة بـ `/api`. (مصدر التفاصيل الدقيقة: `lib/api-spec/openapi.yaml`)

### Health
| Method | Path | الوصف |
|--------|------|-------|
| GET | `/healthz` | فحص الصحة |

### Dashboard
| Method | Path | الوصف | الاستجابة |
|--------|------|-------|-----------|
| GET | `/dashboard/stats` | إحصائيات عامة | `DashboardStats` |

### Teachers
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/teachers` | `search`, `subject`, `status(active\|inactive\|pending)` | `Teacher[]` |
| POST | `/teachers` | `CreateTeacherInput` | `Teacher` |
| GET | `/teachers/{id}` | — | `Teacher` |
| PUT | `/teachers/{id}` | `UpdateTeacherInput` | `Teacher` |
| GET | `/teachers/{id}/stats` | — | `TeacherStats` |
| GET | `/teachers/{id}/students` | — | `Student[]` |

### Students
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/students` | `search`, `teacherId`, `centerId`, `grade` | `Student[]` |
| POST | `/students` | `CreateStudentInput` | `Student` |
| GET | `/students/{id}` | — | `Student` |
| GET | `/students/{id}/progress` | — | `StudentProgress` |

### Centers
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/centers` | `search` | `Center[]` |
| POST | `/centers` | `CreateCenterInput` | `Center` |
| GET | `/centers/{id}` | — | `Center` |

### Lessons
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/lessons` | `teacherId`, `subject`, `type(video\|live\|document)` | `Lesson[]` |
| POST | `/lessons` | `CreateLessonInput` | `Lesson` |

### Exams
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/exams` | `teacherId`, `status(draft\|published\|closed)` | `Exam[]` |
| POST | `/exams` | `CreateExamInput` | `Exam` |
| GET | `/exams/{id}/results` | — | `ExamResult[]` |

### Subscriptions
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/subscriptions` | `status(active\|expired\|cancelled\|trial)`, `planId` | `Subscription[]` |
| POST | `/subscriptions` | `CreateSubscriptionInput` | `Subscription` |
| GET | `/subscriptions/plans` | — | `SubscriptionPlan[]` |

### Analytics
| Method | Path | Query | الاستجابة |
|--------|------|-------|-----------|
| GET | `/analytics/revenue` | `period(7d\|30d\|90d\|1y)` | `RevenueAnalytics` |
| GET | `/analytics/students` | `period(7d\|30d\|90d\|1y)` | `StudentAnalytics` |
| GET | `/analytics/top-teachers` | — | `TopTeacher[]` |

### Notifications
| Method | Path | Query | الاستجابة |
|--------|------|-------|-----------|
| GET | `/notifications` | `userId`, `unreadOnly` | `Notification[]` |

### AI
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/ai/credits` | `userId` | `AiCredits` |
| POST | `/ai/generate-exam` | `GenerateExamInput` | `GeneratedExam` |

### Live Sessions
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/live-sessions` | `teacherId`, `status(scheduled\|live\|ended)` | `LiveSession[]` |
| POST | `/live-sessions` | `CreateLiveSessionInput` | `LiveSession` |

### Assignments
| Method | Path | Query / Body | الاستجابة |
|--------|------|--------------|-----------|
| GET | `/assignments` | `teacherId`, `studentId` | `Assignment[]` |
| POST | `/assignments` | `CreateAssignmentInput` | `Assignment` |

---

## 4. نماذج البيانات (Schemas)

> كل الموديلز فيها حقول إنجليزية + نسخة عربية (`nameAr`, `titleAr`, `subjectAr`, `bioAr`, `cityAr`, `gradeAr`, `messageAr`).
> **في تطبيق الموبايل اعرض دائمًا الحقول العربية** (`*Ar`) كلغة أساسية، واستخدم الإنجليزية كاحتياطي.

### Teacher
```jsonc
{
  "id": "string", "name": "string", "nameAr": "string", "email": "string",
  "phone": "string?", "subject": "string", "subjectAr": "string?",
  "plan": "free | basic | pro | white_label",
  "status": "active | inactive | pending",
  "rating": 4.9, "studentsCount": 342, "monthlyEarnings": 12500,
  "joinedAt": "ISO date", "avatar": "url", "bio": "string?", "bioAr": "string?", "city": "string?"
}
```

### Student
```jsonc
{
  "id": "string", "name": "string", "nameAr": "string", "email": "string",
  "phone": "string?", "grade": "string", "gradeAr": "string?",
  "status": "active | inactive | suspended",
  "teacherId": "string?", "centerId": "string?",
  "attendanceRate": 92, "avgScore": 88, "joinedAt": "ISO date", "avatar": "url",
  "parentName": "string?", "parentPhone": "string?", "city": "string?"
}
```

### StudentProgress
```jsonc
{
  "studentId": "string", "completedLessons": 24, "totalLessons": 40,
  "examsCompleted": 8, "avgScore": 88, "attendanceRate": 92, "streak": 5,
  "badges": ["string"],
  "recentActivity": [{ "type": "string", "title": "string", "date": "ISO", "score": 95 }]
}
```

### Lesson
```jsonc
{
  "id": "string", "title": "string", "titleAr": "string", "subject": "string",
  "teacherId": "string", "teacherName": "string?",
  "type": "video | live | document",
  "duration": 45, "studentsCount": 120,
  "status": "draft | published | archived",
  "thumbnail": "url?", "createdAt": "ISO", "viewsCount": 0
}
```

### Exam
```jsonc
{
  "id": "string", "title": "string", "titleAr": "string", "subject": "string",
  "teacherId": "string", "teacherName": "string?",
  "type": "mcq | essay | mixed",
  "questionsCount": 20, "duration": 60, "totalMarks": 100,
  "status": "draft | published | closed",
  "submissionsCount": 0, "avgScore": 0, "createdAt": "ISO", "scheduledAt": "ISO?"
}
```

### ExamResult
```jsonc
{ "id":"string","examId":"string","studentId":"string","studentName":"string",
  "studentAvatar":"url?","score":95,"totalMarks":100,"grade":"A","submittedAt":"ISO","timeTaken":45 }
```

### Assignment
```jsonc
{ "id":"string","title":"string","titleAr":"string","teacherId":"string","teacherName":"string?",
  "subject":"string","description":"string?","dueDate":"ISO",
  "status":"active | closed | graded","submissionsCount":0,"totalStudents":0,"maxScore":100,"createdAt":"ISO" }
```

### LiveSession
```jsonc
{ "id":"string","title":"string","titleAr":"string","teacherId":"string","teacherName":"string?",
  "subject":"string","status":"scheduled | live | ended","scheduledAt":"ISO","duration":60,
  "attendeesCount":0,"maxAttendees":100,"platform":"zoom | meet | built_in","meetingUrl":"url?","recordingUrl":"url?" }
```

### Notification
```jsonc
{ "id":"string","userId":"string",
  "type":"payment | exam | lesson | system | ai | attendance",
  "title":"string","titleAr":"string","message":"string","messageAr":"string",
  "read":false,"createdAt":"ISO" }
```

### SubscriptionPlan
```jsonc
{ "id":"string","name":"string","nameAr":"string","targetType":"teacher | center",
  "price":1999,"currency":"EGP","billingCycle":"monthly | quarterly | yearly",
  "features":["string"],"maxStudents":100,"storageGb":10,"aiCredits":500,"popular":true }
```

### AiCredits
```jsonc
{ "userId":"string","totalCredits":500,"usedCredits":183,"remainingCredits":317,
  "resetDate":"ISO","plan":"string","dailyLimit":50,"dailyUsed":12 }
```

### TeacherStats
```jsonc
{ "teacherId":"string","totalStudents":342,"activeStudents":298,"totalLessons":47,
  "totalExams":12,"monthlyRevenue":12500,"totalRevenue":150000,"rating":4.9,"reviewsCount":218,
  "attendanceRate":92,"completionRate":87.2,
  "monthlyData":[{ "month":"يناير","students":300,"revenue":10000,"lessons":40 }] }
```

> باقي الموديلز (DashboardStats, Center, RevenueAnalytics, StudentAnalytics, TopTeacher, GeneratedExam …)
> موجودة بالكامل في `openapi.yaml` (قسم `components.schemas`).

---

## 5. الثوابت والـ Enums (مهمة — لا تترجمها كقيم)

> هذه قيم تقنية تُرسل/تُستقبل كما هي بالإنجليزية. الترجمة للعربية تكون **في طبقة العرض فقط** (labels).

| الحقل | القيم |
|------|-------|
| Teacher.plan | `free`, `basic`, `pro`, `white_label` |
| Teacher/Center.status | `active`, `inactive`, `pending` |
| Student.status | `active`, `inactive`, `suspended` |
| Lesson.type | `video`, `live`, `document` |
| Lesson.status | `draft`, `published`, `archived` |
| Exam.type | `mcq`, `essay`, `mixed` |
| Exam.status | `draft`, `published`, `closed` |
| Assignment.status | `active`, `closed`, `graded` |
| LiveSession.status | `scheduled`, `live`, `ended` |
| LiveSession.platform | `zoom`, `meet`, `built_in` |
| Notification.type | `payment`, `exam`, `lesson`, `system`, `ai`, `attendance` |
| Subscription.status | `active`, `expired`, `cancelled`, `trial` |
| Plan.billingCycle | `monthly`, `quarterly`, `yearly` |
| AI difficulty | `easy`, `medium`, `hard` |
| AI language | `ar`, `en` |

### جدول الترجمة المقترح للعرض (Egyptian Arabic)
```
plan:    free=مجاني · basic=أساسي · pro=احترافي · white_label=علامة خاصة
status:  active=نشط · inactive=غير نشط · pending=قيد الانتظار · suspended=موقوف
lesson.type: video=فيديو · live=بث مباشر · document=مستند
exam.type:   mcq=اختيار من متعدد · essay=مقالي · mixed=مختلط
exam.status: draft=مسودة · published=منشور · closed=مغلق
live.status: scheduled=مجدول · live=مباشر الآن · ended=انتهى
```

---

## 6. مرجع التصميم (Design System)

> مأخوذ من المنصة الحالية (`artifacts/edusaas/src/index.css`) لضمان توحيد الهوية بين الويب والموبايل.

### الألوان
| الدور | HSL | Hex تقريبي | استخدام |
|------|-----|-----------|---------|
| Primary (أساسي) | `243 75% 59%` | **#4F46E5** (نيلي/إنديجو) | أزرار رئيسية، روابط، تمييز |
| Secondary (ثانوي) | `180 60% 40%` | **#29A3A3** (تركوازي) | عناصر مساعدة، شارات |
| Background (فاتح) | `210 40% 98%` | **#F8FAFC** | خلفية الشاشات |
| Foreground (نص) | `222 47% 11%` | **#0F172A** | النصوص الأساسية |
| Muted (نص باهت) | `215 16% 47%` | **#64748B** | نص ثانوي/وصف |
| Destructive (خطر) | `0 84% 60%` | **#EF4444** | حذف/أخطاء |
| Accent (تمييز خفيف) | `210 40% 96%` | **#F1F5F9** | خلفيات خفيفة/hover |
| Border (حدود) | `214 32% 91%` | **#E2E8F0** | حدود الكروت/الحقول |
| Card (فاتح) | `0 0% 100%` | **#FFFFFF** | الكروت |
| **Dark — Background** | `222 47% 11%` | **#0F172A** | الوضع الداكن |
| **Dark — Card** | `222 47% 14%` | **#1E293B** | كروت الوضع الداكن |

> يُنصح بدعم **الوضع الفاتح والداكن** (المنصة بتدعمهم).

### الخط (Typography)
- **الخط الأساسي:** **Cairo** (Google Fonts) — يدعم العربية ممتاز. أضِفه في `pubspec.yaml`
  أو استخدم حزمة `google_fonts`.
- أوزان مستخدمة: 400 / 500 / 600 / 700 / 800.
- الأرقام: استخدم **الأرقام اللاتينية (123)** لا الهندية، توحيدًا مع المنصة.

### الاتجاه (RTL)
- التطبيق **RTL بالكامل**. في فلاتر:
  ```dart
  MaterialApp(
    locale: const Locale('ar'),
    supportedLocales: const [Locale('ar'), Locale('en')],
    localizationsDelegates: GlobalMaterialLocalizations.delegates,
    builder: (context, child) =>
        Directionality(textDirection: TextDirection.rtl, child: child!),
  )
  ```
- استخدم `EdgeInsetsDirectional` و `AlignmentDirectional` بدل left/right الثابتة.

### العملة
- كل المبالغ بالجنيه المصري. اعرضها بصيغة: `"1,999 ج.م"` (رقم + مسافة + `ج.م`).
- الـ API بيرجّع المبلغ كرقم + حقل `currency: "EGP"` — التنسيق مسؤولية التطبيق.

### الزوايا والمسافات
- `borderRadius`: ~`12px` (المنصة بتستخدم `0.75rem`).
- مسافات على مضاعفات 4 (4/8/12/16/24).

---

## 7. شاشات تطبيق الطالب (Student App)

> الفلسفة: موبايل-فيرست، بسيط، يركّز على «تعلّم اليوم». مرجع التجربة: صفحات الطالب في الويب
> (`artifacts/edusaas/src/pages/student/`).

| # | الشاشة | الوصف | الـ Endpoints | مرجع الويب |
|---|--------|-------|---------------|------------|
| S1 | **تسجيل الدخول** | دخول الطالب | `POST /auth/login` *(يُنفّذ)* | `pages/Login.tsx` |
| S2 | **الرئيسية / Dashboard** | تقدّم سريع، مهام اليوم، آخر نشاط، شارات | `GET /students/{id}/progress` | `pages/student/StudentDashboard.tsx` |
| S3 | **الدروس** | قائمة الدروس (فيديو/بث/مستند) + بحث | `GET /lessons?teacherId=...` | `pages/student/StudentLessons.tsx` |
| S4 | **تفاصيل الدرس / المشغّل** | تشغيل فيديو أو فتح مستند | `GET /lessons` (عنصر) | — |
| S5 | **الامتحانات** | امتحانات قادمة + نتائج سابقة | `GET /exams?status=published` ، `GET /exams/{id}/results` | `pages/student/StudentExams.tsx` |
| S6 | **خوض امتحان** | عرض الأسئلة (mcq/مقالي) والتسليم | *(يحتاج endpoint تسليم — انظر §11)* | — |
| S7 | **الواجبات** | الواجبات المطلوبة وحالتها | `GET /assignments?studentId=...` | `pages/teacher/TeacherAssignments.tsx` (مرجع شكل) |
| S8 | **البث المباشر** | الحصص المباشرة (انضمام عبر رابط) | `GET /live-sessions` | `pages/teacher/TeacherLive.tsx` |
| S9 | **التقدّم** | متوسط الدرجات، الحضور، إتقان المواد، الشارات | `GET /students/{id}/progress` | `pages/student/StudentProgress.tsx` |
| S10 | **الإشعارات** | إشعارات الطالب | `GET /notifications?userId=...` | داخل `DashboardLayout.tsx` |
| S11 | **الملف الشخصي** | بيانات الطالب + اشتراكه | `GET /students/{id}` ، `GET /subscriptions?...` | — |

---

## 8. شاشات لوحة المدرّس المبسّطة (Teacher App)

> الفلسفة: «أدِر صفّك من تليفونك». مرجع التجربة: صفحات المدرّس في الويب
> (`artifacts/edusaas/src/pages/teacher/`).

| # | الشاشة | الوصف | الـ Endpoints | مرجع الويب |
|---|--------|-------|---------------|------------|
| T1 | **تسجيل الدخول** | دخول المدرّس | `POST /auth/login` *(يُنفّذ)* | `pages/Login.tsx` |
| T2 | **لوحة التحكم** | ملخص: عدد الطلاب، الدخل الشهري، التقييم، رصيد الذكاء الاصطناعي | `GET /teachers/{id}/stats` ، `GET /ai/credits?userId=...` | `pages/teacher/TeacherDashboard.tsx` |
| T3 | **طلابي** | قائمة طلاب المدرّس + بحث + إضافة | `GET /teachers/{id}/students` ، `POST /students` | `pages/teacher/TeacherStudents.tsx` |
| T4 | **الدروس** | عرض/إنشاء درس | `GET /lessons?teacherId=...` ، `POST /lessons` | `pages/teacher/TeacherLessons.tsx` |
| T5 | **الامتحانات** | عرض/إنشاء امتحان + النتائج | `GET /exams?teacherId=...` ، `POST /exams` ، `GET /exams/{id}/results` | `pages/teacher/TeacherExams.tsx` |
| T6 | **الواجبات** | عرض/إنشاء واجب | `GET /assignments?teacherId=...` ، `POST /assignments` | `pages/teacher/TeacherAssignments.tsx` |
| T7 | **البث المباشر** | جدولة/بدء حصة مباشرة | `GET /live-sessions?teacherId=...` ، `POST /live-sessions` | `pages/teacher/TeacherLive.tsx` |
| T8 | **التحليلات** | رسوم: الطلاب، الدخل، الدروس شهريًا | `GET /teachers/{id}/stats` (`monthlyData`) | `pages/teacher/TeacherAnalytics.tsx` |
| T9 | **المساعد الذكي (AI)** | توليد امتحان بالذكاء الاصطناعي | `POST /ai/generate-exam` ، `GET /ai/credits` | `pages/teacher/TeacherAI.tsx` |
| T10 | **الإشعارات** | إشعارات المدرّس | `GET /notifications?userId=...` | `DashboardLayout.tsx` |

---

## 9. التنقّل (Navigation)

- **Bottom Navigation Bar** (موبايل-فيرست) — RTL، أيقونات + نص عربي.
  - **الطالب:** الرئيسية · الدروس · الامتحانات · التقدّم · حسابي
  - **المدرّس:** اللوحة · الطلاب · المحتوى (دروس/امتحانات/واجبات) · التحليلات · حسابي
- شاشة دخول واحدة تختار الدور (`student` / `teacher`) ثم توجّه للستاك المناسب.
- استخدم `go_router` للتنقّل وحفظ المسارات.

---

## 10. المراجع والموديولات الحالية

> الجزء الإداري (إدارة المنصة/الطلاب/المدرسين/المراكز/الإعدادات) **اتعمل بالفعل كـ Web**
> ولا يُعاد بناؤه في الموبايل. كله موجود في هذا المستودع (repository) — هو نفسه «رابط التحميل»:
> يمكن لفريقك تحميله كـ ZIP من Replit أو استنساخه من Git.

### موديولات الإدارة (Web — مرجع وظيفي للموبايل)
| الموديول | المسار |
|----------|--------|
| لوحة المدير العام | `artifacts/edusaas/src/pages/admin/AdminDashboard.tsx` |
| إدارة المدرّسين | `artifacts/edusaas/src/pages/admin/AdminTeachers.tsx` |
| إدارة الطلاب | `artifacts/edusaas/src/pages/admin/AdminStudents.tsx` |
| إدارة المراكز | `artifacts/edusaas/src/pages/admin/AdminCenters.tsx` |
| الاشتراكات | `artifacts/edusaas/src/pages/admin/AdminSubscriptions.tsx` |
| التحليلات | `artifacts/edusaas/src/pages/admin/AdminAnalytics.tsx` |
| الإعدادات (5 تبويبات) | `artifacts/edusaas/src/pages/admin/AdminSettings.tsx` |

### مكوّنات وملفات مرجعية مهمة
| العنصر | المسار |
|--------|--------|
| **عقد الـ API (مصدر الحقيقة)** | `lib/api-spec/openapi.yaml` |
| **كود السيرفر** | `artifacts/api-server/src/` |
| **البيانات التجريبية (شكل البيانات الواقعي)** | `artifacts/api-server/src/data/demo.ts` |
| **توكنز التصميم (ألوان/خط)** | `artifacts/edusaas/src/index.css` |
| **شل التنقّل/الهيدر** | `artifacts/edusaas/src/components/layout/DashboardLayout.tsx` |

---

## 11. ملاحظات الإنتاج (Production) — اتفق عليها مع الـ Backend

هذه نقاط تحتاج تنسيق مع فريق الـ Backend قبل الإطلاق (بعضها endpoints غير موجودة الآن):

1. **المصادقة (Auth):** تنفيذ `/auth/*` (انظر §2).
2. **تسليم الامتحان من الطالب:** يلزم `POST /exams/{id}/submit` (غير موجود حاليًا — أضِفه).
3. **تحديث حالة قراءة الإشعار:** يلزم `PATCH /notifications/{id}` أو `POST /notifications/read` (غير موجود).
4. **الدفع (الجنيه المصري):** تكامل بوابات مصرية: **Fawry، InstaPay، المحافظ (فودافون كاش)، فيزا/ماستركارد**.
   استخدم SDK رسمي للبوابة + Webhook على السيرفر لتأكيد الدفع.
5. **الإشعارات Push:** **FCM** (أندرويد) + **APNs** (iOS). يلزم endpoint لتسجيل توكن الجهاز
   (مثل `POST /devices`) وإرسال الإشعارات من السيرفر.
6. **رفع الملفات/الفيديو:** للدروس والواجبات — اتفق على آلية التخزين (Object Storage) ورابط الرفع.
7. **البث المباشر:** `LiveSession.meetingUrl` يفتح Zoom/Meet؛ لو `built_in` ستحتاج تكامل WebRTC.
8. **التدويل (i18n):** اعرض الحقول `*Ar` كأساس؛ جهّز ملفات ترجمة (`arb`) لنصوص الواجهة الثابتة.

---

## 12. قائمة مهام فريق فلاتر (Checklist)

- [ ] تهيئة مشروع فلاتر + `go_router` + `dio` + إدارة حالة (Riverpod/Bloc).
- [ ] توليد طبقة الـ API من `openapi.yaml` (openapi-generator).
- [ ] إعداد Base URL قابل للتهيئة (`--dart-define`).
- [ ] تفعيل RTL + خط Cairo + ثيم فاتح/داكن من جدول الألوان (§6).
- [ ] بناء شاشات الطالب S1–S11 (§7).
- [ ] بناء شاشات المدرّس T1–T10 (§8).
- [ ] طبقة الترجمة لقيم الـ enums (§5) — لا تترجم القيم المرسلة للسيرفر.
- [ ] التنسيق مع الـ Backend على نقاط الإنتاج (§11): Auth، تسليم الامتحان، الإشعارات، الدفع.
- [ ] اختبار على جهاز فعلي (Android/iOS) — تذكّر: لا توجد معاينة حية على Replit لفلاتر.

---

_آخر تحديث: مايو 2026 · مصدر الحقيقة للعقد دائمًا هو `lib/api-spec/openapi.yaml`._
