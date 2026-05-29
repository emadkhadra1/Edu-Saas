import { Link, useRoute, useLocation } from "wouter";
import {
  GraduationCap,
  MapPin,
  Users,
  BookOpen,
  Building2,
  Calendar,
  PlusCircle,
  Star,
  Network,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ShareButton } from "@/components/ShareButton";
import { usePageMeta } from "@/hooks/use-page-meta";
import {
  useGetCenterPublicSite,
  type Group,
  type Teacher,
} from "@workspace/api-client-react";

function formatEGP(amount: number | null | undefined): string {
  return `${Math.round(amount ?? 0).toLocaleString("en-US")} ج.م`;
}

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

export default function PublicCenterSite() {
  const [, params] = useRoute("/centers/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ?? "";
  const { data, isLoading, isError } = useGetCenterPublicSite(id);

  const centerName = data?.center
    ? data.center.nameAr || data.center.name
    : "";
  const centerCity = data?.center
    ? data.center.cityAr || data.center.city
    : "";
  usePageMeta({
    title: centerName ? `${centerName} | EduSaaS` : undefined,
    description: data?.center
      ? data.center.description ||
        `صفحة ${centerName}${centerCity ? ` في ${centerCity}` : ""} على منصة EduSaaS. تعرّف على المدرّسين والكورسات واشترك أونلاين.`
      : undefined,
    image: data?.center ? data.center.logo || undefined : undefined,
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
          <div className="h-48 rounded-2xl animate-pulse bg-slate-200 dark:bg-slate-800" />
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
            المركز غير موجود
          </p>
          <Link href="/explore">
            <Button>رجوع للاستكشاف</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { center, teachers, groups } = data;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-slate-950">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="container mx-auto px-4 py-10">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <Avatar className="h-24 w-24 md:h-28 md:w-28 rounded-2xl border border-slate-200 dark:border-slate-800">
                <AvatarImage src={center.logo} />
                <AvatarFallback className="rounded-2xl">
                  <Building2 className="h-10 w-10" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                    {center.nameAr || center.name}
                  </h1>
                  <ShareButton
                    title={`${center.nameAr || center.name} | EduSaaS`}
                    text={`اطّلع على صفحة ${center.nameAr || center.name} على منصة EduSaaS`}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {center.cityAr || center.city}
                  </span>
                  <span className="flex items-center gap-1">
                    <Network className="h-4 w-4" />
                    {center.branchesCount} فروع
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {center.studentsCount} طالب
                  </span>
                  <span className="flex items-center gap-1">
                    <GraduationCap className="h-4 w-4" />
                    {teachers.length} مدرّس
                  </span>
                </div>
                {center.description ? (
                  <p className="max-w-3xl text-slate-600 dark:text-slate-400 leading-relaxed">
                    {center.description}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-10 space-y-12">
          {/* Teachers */}
          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                مدرّسو المركز
              </h2>
            </div>
            {teachers.length === 0 ? (
              <p className="text-slate-500">لا يوجد مدرّسون مسجّلون بعد.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teachers.map((t: Teacher) => (
                  <Link key={t.id} href={`/teachers/${t.id}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow border-slate-200 dark:border-slate-800 cursor-pointer h-full">
                      <CardContent className="p-6">
                        <div className="flex gap-4">
                          <Avatar className="h-16 w-16 border-2 border-slate-100 dark:border-slate-800">
                            <AvatarImage src={t.avatar} />
                            <AvatarFallback>{t.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="space-y-1">
                            <h3 className="font-bold text-lg">
                              {t.nameAr || t.name}
                            </h3>
                            <p className="text-sm text-slate-500">
                              {t.subjectAr || t.subject}
                            </p>
                            <div className="flex items-center gap-1 text-sm text-amber-500">
                              <Star className="h-4 w-4 fill-current" />
                              <span className="font-medium">{t.rating}</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {t.studentsCount} طالب
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {t.city || "أونلاين"}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Courses across center */}
          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                كل كورسات المركز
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
                          <Link
                            href={`/teachers/${g.teacherId}`}
                            className="text-xs text-primary hover:underline"
                          >
                            {g.teacherName}
                          </Link>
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
