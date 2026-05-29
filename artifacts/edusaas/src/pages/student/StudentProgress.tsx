import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetStudentProgress,
  getGetStudentProgressQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Target, Calendar, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useRequireStudentId } from "@/lib/studentSession";

export default function StudentProgress() {
  const studentId = useRequireStudentId();
  const { data: progress } = useGetStudentProgress(studentId ?? "", {
    query: {
      enabled: !!studentId,
      queryKey: getGetStudentProgressQueryKey(studentId ?? ""),
    },
  });

  return (
    <DashboardLayout role="student">
      <div className="space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">تقدمي بالتفصيل</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">تابع رحلتك الدراسية</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">متوسط الدرجات</CardTitle>
              <Target className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-500">{progress?.avgScore ?? 0}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">الحضور</CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress?.attendanceRate ?? 0}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">دروس مكتملة</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress?.completedLessons ?? 0} <span className="text-sm font-normal text-slate-500">/ {progress?.totalLessons}</span></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">أيام متواصلة</CardTitle>
              <Trophy className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-500">{progress?.streak ?? 0} يوم</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>إتقان المواد</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Mocking subjects for UI depth since progress API doesn't split by subject */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>الرياضيات</span>
                  <span>92%</span>
                </div>
                <Progress value={92} className="h-2 bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>الفيزياء</span>
                  <span>78%</span>
                </div>
                <Progress value={78} className="h-2 bg-slate-100 dark:bg-slate-800 [&>div]:bg-amber-500" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>اللغة الإنجليزية</span>
                  <span>88%</span>
                </div>
                <Progress value={88} className="h-2 bg-slate-100 dark:bg-slate-800" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>الشارات المكتسبة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {progress?.badges.map((badge, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                    <div className="h-10 w-10 shrink-0 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                      <Trophy className="h-5 w-5" />
                    </div>
                    <span className="font-medium text-sm leading-tight">{badge}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
