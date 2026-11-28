import { useState } from "react";
import { Link } from "wouter";
import {
  GraduationCap,
  Search,
  Star,
  MapPin,
  Building2,
  Users,
  Network,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useGetTeachers, useGetCenters } from "@workspace/api-client-react";

const PLAN_LABELS: Record<string, string> = {
  free: "مجاني",
  basic: "أساسي",
  pro: "احترافي",
  white_label: "علامة خاصة",
};

export default function Explore() {
  const { data: teachers, isLoading: teachersLoading } = useGetTeachers();
  const { data: centers, isLoading: centersLoading } = useGetCenters();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filteredTeachers = (teachers ?? []).filter((t) => {
    if (!q) return true;
    return [t.name, t.nameAr, t.subject, t.subjectAr, t.city]
      .filter(Boolean)
      .some((v) => v!.toLowerCase().includes(q));
  });
  const filteredCenters = (centers ?? []).filter((c) => {
    if (!q) return true;
    return [c.name, c.nameAr, c.city, c.cityAr]
      .filter(Boolean)
      .some((v) => v!.toLowerCase().includes(q));
  });

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="px-4 lg:px-8 h-20 flex items-center justify-between border-b bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <Link href="/" className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            EduSaaS
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="outline">تسجيل الدخول</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-10 text-center max-w-2xl mx-auto space-y-4">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
            دور على المعلم المناسب ليك
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            اكتشف أفضل المعلمين والمراكز التعليمية في منطقتك.
          </p>
          <div className="flex gap-2 mt-6">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-3 h-5 w-5 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pr-10 h-12"
                placeholder="ابحث بالمادة أو الاسم أو المدينة..."
              />
            </div>
          </div>
        </div>

        <Tabs defaultValue="teachers" className="w-full">
          <TabsList className="mx-auto mb-8 grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="teachers" className="gap-2">
              <GraduationCap className="h-4 w-4" />
              المعلمون
            </TabsTrigger>
            <TabsTrigger value="centers" className="gap-2">
              <Building2 className="h-4 w-4" />
              المراكز
            </TabsTrigger>
          </TabsList>

          <TabsContent value="teachers">
            {teachersLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card
                    key={i}
                    className="h-64 animate-pulse bg-slate-100 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : filteredTeachers.length === 0 ? (
              <p className="text-center text-slate-500 py-12">
                لا يوجد معلمون مطابقون لبحثك.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTeachers.map((teacher) => (
                  <Link key={teacher.id} href={`/teachers/${teacher.id}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow border-slate-200 dark:border-slate-800 cursor-pointer h-full">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex gap-4">
                            <Avatar className="h-16 w-16 border-2 border-slate-100">
                              <AvatarImage src={teacher.avatar} />
                              <AvatarFallback>
                                {teacher.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-bold text-lg">
                                {teacher.nameAr || teacher.name}
                              </h3>
                              <p className="text-sm text-slate-500 mb-2">
                                {teacher.subjectAr || teacher.subject}
                              </p>
                              <div className="flex items-center gap-1 text-sm text-amber-500">
                                <Star className="h-4 w-4 fill-current" />
                                <span className="font-medium">
                                  {teacher.rating}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1 text-slate-500">
                            <MapPin className="h-4 w-4" />
                            {teacher.city || "أونلاين"}
                          </div>
                          <Badge variant="secondary">
                            باقة {PLAN_LABELS[teacher.plan] ?? teacher.plan}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="centers">
            {centersLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card
                    key={i}
                    className="h-56 animate-pulse bg-slate-100 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : filteredCenters.length === 0 ? (
              <p className="text-center text-slate-500 py-12">
                لا توجد مراكز مطابقة لبحثك.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCenters.map((center) => (
                  <Link key={center.id} href={`/centers/${center.id}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow border-slate-200 dark:border-slate-800 cursor-pointer h-full">
                      <CardContent className="p-6">
                        <div className="flex gap-4">
                          <Avatar className="h-16 w-16 rounded-xl border-2 border-slate-100">
                            <AvatarImage src={center.logo} />
                            <AvatarFallback className="rounded-xl">
                              <Building2 className="h-7 w-7" />
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-bold text-lg">
                              {center.nameAr || center.name}
                            </h3>
                            <p className="text-sm text-slate-500 mb-2 flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {center.cityAr || center.city}
                            </p>
                            <Badge variant="secondary">
                              باقة {PLAN_LABELS[center.plan] ?? center.plan}
                            </Badge>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <GraduationCap className="h-4 w-4" />
                            {center.teachersCount} مدرّس
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {center.studentsCount} طالب
                          </span>
                          <span className="flex items-center gap-1">
                            <Network className="h-4 w-4" />
                            {center.branchesCount} فروع
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
