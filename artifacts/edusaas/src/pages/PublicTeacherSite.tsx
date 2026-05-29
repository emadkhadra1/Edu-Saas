import { Link, useRoute, useLocation } from "wouter";
import {
  GraduationCap,
  Star,
  MapPin,
  Users,
  BookOpen,
  FileText,
  Building2,
  Calendar,
  PlusCircle,
  Clock,
  Video,
  FileType,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ShareButton } from "@/components/ShareButton";
import { usePageMeta } from "@/hooks/use-page-meta";
import {
  useGetTeacherPublicSite,
  type Group,
  type Lesson,
  type Exam,
} from "@workspace/api-client-react";

function formatEGP(amount: number | null | undefined): string {
  return `${Math.round(amount ?? 0).toLocaleString("en-US")} ج.م`;
}

const LESSON_TYPE: Record<string, { label: string; icon: typeof Video }> = {
  video: { label: "فيديو", icon: Video },
  live: { label: "مباشر", icon: Video },
  document: { label: "ملف", icon: FileType },
};

function SiteHeader() {
  return (
    <header className="px-4 lg:px-8 h-20 flex items-center justify-between border-b bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
      <Link href="/" className="flex items-center gap-2">
        <GraduationCap className="h-8 w-8 text-primary" />
        <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          EduSaaS
        </span>
      </Link>
      <div className="flex items-center gap-3">
        <Link href="/explore">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            رجوع للاستكشاف
          </Button>
        </Link>
        <Link href="/login">
          <Button variant="outline">تسجيل الدخول</Button>
        </Link>
      </div>
    </header>
  );
}

export default function PublicTeacherSite() {
  const [, params] = useRoute("/teachers/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ?? "";
  const { data, isLoading, isError } = useGetTeacherPublicSite(id);

  const teacherName = data?.teacher
    ? data.teacher.nameAr || data.teacher.name
    : "";
  const teacherSubject = data?.teacher
    ? data.teacher.subjectAr || data.teacher.subject
    : "";
  usePageMeta({
    title: teacherName
      ? `${teacherName} — ${teacherSubject} | EduSaaS`
      : undefined,
    description: data?.teacher
      ? data.teacher.bioAr ||
        data.teacher.bio ||
        `صفحة ${teacherName}${teacherSubject ? ` لمادة ${teacherSubject}` : ""} على منصة EduSaaS. اكتشف الكورسات والدروس والامتحانات واشترك أونلاين.`
      : undefined,
    image: data?.teacher
      ? data.teacher.coverImage || data.teacher.avatar || undefined
      : undefined,
    url: typeof window !== "undefined" ? window.location.href : undefined,
  });

  function subscribe(groupId: string) {
    const next = encodeURIComponent(`/student/groups?subscribe=${groupId}`);
    setLocation(`/login?next=${next}`);
  }

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-slate-950">
        <SiteHeader />
        <div className="flex-1 container mx-auto px-4 py-8 space-y-6">
          <div className="h-56 rounded-2xl animate-pulse bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card
                key={i}
                className="h-48 animate-pulse bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-slate-950">
        <SiteHeader />
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 p-8">
          <p className="text-xl font-semibold text-slate-700 dark:text-slate-300">
            المدرّس غير موجود
          </p>
          <Link href="/explore">
            <Button>رجوع للاستكشاف</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { teacher, center, groups, lessons, exams } = data;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-slate-950">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero / profile */}
        <section className="relative">
          <div className="h-48 md:h-64 w-full overflow-hidden bg-primary/10">
            {teacher.coverImage ? (
              <img
                src={teacher.coverImage}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent" />
          </div>

          <div className="container mx-auto px-4">
            <div className="relative -mt-16 md:-mt-20 flex flex-col md:flex-row md:items-end gap-4 md:gap-6 pb-2">
              <Avatar className="h-28 w-28 md:h-36 md:w-36 border-4 border-white dark:border-slate-900 shadow-lg">
                <AvatarImage src={teacher.avatar} />
                <AvatarFallback className="text-3xl">
                  {teacher.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2 md:pb-2">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                    {teacher.nameAr || teacher.name}
                  </h1>
                  <ShareButton
                    title={`${teacher.nameAr || teacher.name} | EduSaaS`}
                    text={`اطّلع على صفحة ${teacher.nameAr || teacher.name} على منصة EduSaaS`}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <Badge variant="secondary" className="text-sm">
                    {teacher.subjectAr || teacher.subject}
                  </Badge>
                  <span className="flex items-center gap-1 text-amber-500 font-medium">
                    <Star className="h-4 w-4 fill-current" />
                    {teacher.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {teacher.studentsCount} طالب
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {teacher.city || "أونلاين"}
                  </span>
                  {center ? (
                    <Link
                      href={`/centers/${center.id}`}
                      className="flex items-center gap-1 text-primary hover:underline"
                    >
                      <Building2 className="h-4 w-4" />
                      {center.nameAr || center.name}
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
            {teacher.bioAr || teacher.bio ? (
              <p className="mt-4 max-w-3xl text-slate-600 dark:text-slate-400 leading-relaxed">
                {teacher.bioAr || teacher.bio}
              </p>
            ) : null}
          </div>
        </section>

        <div className="container mx-auto px-4 py-10 space-y-12">
          {/* Courses */}
          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                الكورسات المتاحة
              </h2>
            </div>
            {groups.length === 0 ? (
              <p className="text-slate-500">لا توجد كورسات متاحة حاليًا.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groups.map((g: Group) => (
                  <Card
                    key={g.id}
                    className="overflow-hidden flex flex-col border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow"
                  >
                    {g.thumbnail ? (
                      <div className="h-36 w-full overflow-hidden">
                        <img
                          src={g.thumbnail}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : null}
                    <CardContent className="p-5 flex-1 flex flex-col gap-3">
                      <div className="space-y-1">
                        <h3 className="font-bold text-lg leading-tight">
                          {g.nameAr || g.name}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary">{g.subject}</Badge>
                          {g.gradeAr ? (
                            <span className="text-xs text-slate-500">
                              {g.gradeAr}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      {g.description ? (
                        <p className="text-sm text-slate-500 line-clamp-2">
                          {g.description}
                        </p>
                      ) : null}
                      <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {g.studentsCount} طالب
                        </span>
                        {g.schedule ? (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {g.schedule}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                        <span className="font-bold text-lg text-primary">
                          {formatEGP(g.price)}
                        </span>
                        <Button className="gap-2" onClick={() => subscribe(g.id)}>
                          <PlusCircle className="h-4 w-4" />
                          اشترك
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Lessons preview */}
          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <Video className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                نماذج من الدروس
              </h2>
            </div>
            {lessons.length === 0 ? (
              <p className="text-slate-500">لا توجد دروس منشورة بعد.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lessons.map((l: Lesson) => {
                  const meta = LESSON_TYPE[l.type] ?? LESSON_TYPE.video;
                  const Icon = meta.icon;
                  return (
                    <Card
                      key={l.id}
                      className="overflow-hidden border-slate-200 dark:border-slate-800"
                    >
                      {l.thumbnail ? (
                        <div className="h-32 w-full overflow-hidden relative">
                          <img
                            src={l.thumbnail}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                          <Badge className="absolute top-2 right-2 gap-1">
                            <Icon className="h-3 w-3" />
                            {meta.label}
                          </Badge>
                        </div>
                      ) : null}
                      <CardContent className="p-4 space-y-2">
                        <h3 className="font-semibold leading-tight line-clamp-2">
                          {l.titleAr || l.title}
                        </h3>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          {l.duration ? (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {l.duration} دقيقة
                            </span>
                          ) : null}
                          <span className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {l.studentsCount}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {/* Exams preview */}
          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                نماذج الامتحانات
              </h2>
            </div>
            {exams.length === 0 ? (
              <p className="text-slate-500">لا توجد امتحانات منشورة بعد.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {exams.map((e: Exam) => (
                  <Card
                    key={e.id}
                    className="border-slate-200 dark:border-slate-800"
                  >
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-semibold leading-tight line-clamp-2">
                            {e.titleAr || e.title}
                          </h3>
                          <Badge variant="secondary">{e.subject}</Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>{e.questionsCount} سؤال</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {e.duration} دقيقة
                        </span>
                        <span>{e.totalMarks} درجة</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="w-full py-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="container px-4 mx-auto text-center text-sm text-slate-500 dark:text-slate-400">
          © 2024 EduSaaS. جميع الحقوق محفوظة.
        </div>
      </footer>
    </div>
  );
}
