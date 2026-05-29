import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetStudentProgress } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Target, Calendar, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function StudentProgress() {
  const { data: progress, isLoading } = useGetStudentProgress("s1");

  return (
    <DashboardLayout role="student">
      <div className="space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Detailed Progress</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Track your academic journey / تتبع رحلتك الأكاديمية</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Avg Score</CardTitle>
              <Target className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-500">{progress?.avgScore ?? 0}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Attendance</CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress?.attendanceRate ?? 0}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Lessons Done</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress?.completedLessons ?? 0} <span className="text-sm font-normal text-slate-500">/ {progress?.totalLessons}</span></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Active Streak</CardTitle>
              <Trophy className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-500">{progress?.streak ?? 0} Days</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Subject Mastery</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Mocking subjects for UI depth since progress API doesn't split by subject */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Mathematics</span>
                  <span>92%</span>
                </div>
                <Progress value={92} className="h-2 bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Physics</span>
                  <span>78%</span>
                </div>
                <Progress value={78} className="h-2 bg-slate-100 dark:bg-slate-800 [&>div]:bg-amber-500" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>English</span>
                  <span>88%</span>
                </div>
                <Progress value={88} className="h-2 bg-slate-100 dark:bg-slate-800" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Earned Badges / الشارات المكتسبة</CardTitle>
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
