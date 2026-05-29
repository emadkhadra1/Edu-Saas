import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetTeacherStats, useGetAiCredits } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, FileText, Star, Sparkles, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useLocation } from "wouter";

export default function TeacherDashboard() {
  const teacherId = "t1";
  const [, navigate] = useLocation();
  const { data: stats, isLoading } = useGetTeacherStats(teacherId);
  const { data: aiCredits } = useGetAiCredits({ userId: teacherId });

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Teacher Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Welcome back! / أهلاً بك مجدداً</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => navigate("/teacher/ai")}>
              <Sparkles className="h-4 w-4" /> Generate Quiz
            </Button>
            <Button className="gap-2" onClick={() => navigate("/teacher/lessons")}>
              <Plus className="h-4 w-4" /> New Lesson
            </Button>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Total Students</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalStudents ?? "-"}</div>
              <p className="text-xs text-emerald-500 font-medium mt-1">{stats?.activeStudents ?? "-"} active this week</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Published Lessons</CardTitle>
              <BookOpen className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalLessons ?? "-"}</div>
              <p className="text-xs text-slate-500 font-medium mt-1">Across all subjects</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Exams Created</CardTitle>
              <FileText className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalExams ?? "-"}</div>
              <p className="text-xs text-slate-500 font-medium mt-1">Avg completion: {stats?.completionRate ?? "-"}%</p>
            </CardContent>
          </Card>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-primary-foreground/80">Student Rating</CardTitle>
              <Star className="h-4 w-4 fill-current" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.rating ?? "-"}/5.0</div>
              <p className="text-xs text-primary-foreground/80 font-medium mt-1">From {stats?.reviewsCount ?? "-"} reviews</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="col-span-1 lg:col-span-2">
            <CardHeader>
              <CardTitle>Growth Overview / نظرة عامة على النمو</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                {isLoading ? (
                  <div className="w-full h-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats?.monthlyData ?? []}>
                      <defs>
                        <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--background))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Area type="monotone" dataKey="students" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorStudents)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-1 border-primary/20 bg-gradient-to-b from-white to-primary/5 dark:from-slate-900 dark:to-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                AI Credits / الرصيد الذكي
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Available Credits</span>
                  <span>{aiCredits?.remainingCredits ?? 0} / {aiCredits?.totalCredits ?? 0}</span>
                </div>
                <Progress value={((aiCredits?.remainingCredits ?? 0) / (aiCredits?.totalCredits ?? 1)) * 100} className="h-2" />
                <p className="text-xs text-slate-500 text-center mt-2">Resets on {new Date(aiCredits?.resetDate ?? Date.now()).toLocaleDateString()}</p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm font-medium">Quick Actions</p>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate("/teacher/ai")}>
                  <FileText className="h-4 w-4 text-primary" />
                  Generate MCQ Exam
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate("/teacher/ai")}>
                  <BookOpen className="h-4 w-4 text-primary" />
                  Draft Lesson Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
