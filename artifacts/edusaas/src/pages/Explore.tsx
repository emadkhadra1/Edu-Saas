import { Link } from "wouter";
import { GraduationCap, Search, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useGetTeachers } from "@workspace/api-client-react";

const PLAN_LABELS: Record<string, string> = {
  free: "مجاني",
  basic: "أساسي",
  pro: "احترافي",
  white_label: "علامة خاصة",
};

export default function Explore() {
  const { data: teachers, isLoading } = useGetTeachers();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="px-4 lg:px-8 h-20 flex items-center justify-between border-b bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <Link href="/" className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">EduSaaS</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="outline">تسجيل الدخول</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-12 text-center max-w-2xl mx-auto space-y-4">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">دور على المعلم المناسب ليك</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">اكتشف أفضل المعلمين والمراكز التعليمية في منطقتك.</p>
          <div className="flex gap-2 mt-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <Input className="pl-10 h-12" placeholder="ابحث بالمادة أو الاسم أو المدينة..." />
            </div>
            <Button className="h-12 px-8">ابحث</Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="h-64 animate-pulse bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers?.map((teacher) => (
              <Card key={teacher.id} className="overflow-hidden hover:shadow-lg transition-shadow border-slate-200 dark:border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      <Avatar className="h-16 w-16 border-2 border-slate-100">
                        <AvatarImage src={teacher.avatar} />
                        <AvatarFallback>{teacher.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-bold text-lg">{teacher.name}</h3>
                        <p className="text-sm text-slate-500 mb-2">{teacher.subject}</p>
                        <div className="flex items-center gap-1 text-sm text-amber-500">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="font-medium">{teacher.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 text-slate-500">
                      <MapPin className="h-4 w-4" />
                      {teacher.city || "أونلاين"}
                    </div>
                    <Badge variant="secondary">باقة {PLAN_LABELS[teacher.plan] ?? teacher.plan}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
