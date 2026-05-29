import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetStudentProgress, useGetExams, useGetLessons } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Clock, BookOpen, Target, PlayCircle, FileText } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function StudentDashboard() {
  const studentId = "s1";
  const { data: progress, isLoading } = useGetStudentProgress(studentId);
  const { data: upcomingExams } = useGetExams({ status: "published" }); // mock passing params

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Learning Portal</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Keep up the great work! / واصل عملك الرائع!</p>
        </div>

        {/* Top Highlight */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-none shadow-lg">
            <CardContent className="p-8 flex flex-col sm:flex-row items-center gap-8">
              <div className="relative w-32 h-32 shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="opacity-20" />
                  <circle 
                    cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * (progress?.completedLessons ?? 0) / (progress?.totalLessons ?? 1))}
                    className="text-white drop-shadow-md"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold">{Math.round(((progress?.completedLessons ?? 0) / (progress?.totalLessons ?? 1)) * 100)}%</span>
                </div>
              </div>
              <div className="space-y-2 text-center sm:text-left">
                <h2 className="text-2xl font-bold">Course Progress</h2>
                <p className="text-primary-foreground/80">You've completed {progress?.completedLessons} out of {progress?.totalLessons} lessons. You're right on track!</p>
                <div className="flex gap-2 justify-center sm:justify-start mt-4">
                  <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-none gap-1">
                    <Trophy className="h-3 w-3" /> {progress?.streak} Day Streak
                  </Badge>
                  <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-none gap-1">
                    <Target className="h-3 w-3" /> {progress?.avgScore}% Avg Score
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Recent Badges / الشارات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {progress?.badges.map((badge, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center border-2 border-amber-200">
                      <Trophy className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-medium text-center">{badge}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Upcoming Tasks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Upcoming Tasks / المهام القادمة
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingExams?.slice(0, 3).map((exam) => (
                <div key={exam.id} className="flex items-start gap-4 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                  <div className="p-2 rounded-md bg-primary/10 text-primary shrink-0">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">{exam.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{exam.subject} • {exam.duration} mins</p>
                  </div>
                  <Badge variant="outline" className="shrink-0">{new Date(exam.scheduledAt!).toLocaleDateString()}</Badge>
                </div>
              ))}
              {(!upcomingExams || upcomingExams.length === 0) && (
                <div className="text-center py-6 text-slate-500">
                  <p>No upcoming tasks. You're all caught up!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PlayCircle className="h-5 w-5 text-primary" />
                Recent Activity / النشاط الأخير
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative border-l border-slate-200 dark:border-slate-800 ml-3 space-y-6">
                {progress?.recentActivity.map((activity, i) => (
                  <div key={i} className="pl-6 relative">
                    <span className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-primary ring-4 ring-white dark:ring-slate-950" />
                    <p className="text-sm font-medium">{activity.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-500">{new Date(activity.date).toLocaleDateString()}</span>
                      {activity.score && (
                        <Badge variant="secondary" className="text-[10px] h-4">Score: {activity.score}%</Badge>
                      )}
                    </div>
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
