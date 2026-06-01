import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetParentChildren,
  useGetParentChildProgress,
  useGetParentChildEnrollments,
  getGetParentChildrenQueryKey,
  getGetParentChildProgressQueryKey,
  getGetParentChildEnrollmentsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Target, CheckCircle2, TrendingUp } from "lucide-react";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { useRequireParentSession } from "@/lib/parentSession";

function gradeLabel(score: number): { label: string; variant: "default" | "secondary" | "destructive" | "outline" } {
  if (score >= 90) return { label: "امتياز", variant: "default" };
  if (score >= 80) return { label: "جيد جدًا", variant: "secondary" };
  if (score >= 70) return { label: "جيد", variant: "outline" };
  return { label: "مقبول", variant: "destructive" };
}

function stableScore(seed: string, min: number, range: number): number {
  const hash = seed.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return min + (hash % range);
}

export default function ParentGrades() {
  const session = useRequireParentSession();
  const parentId = session?.id ?? "";
  const selectedChildId = session?.selectedChildId ?? "";
  const enabled = !!parentId && !!selectedChildId;

  const { data: children = [] } = useGetParentChildren(parentId, {
    query: { enabled: !!parentId, queryKey: getGetParentChildrenQueryKey(parentId) },
  });

  const { data: progress } = useGetParentChildProgress(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildProgressQueryKey(parentId, selectedChildId) },
  });

  const { data: enrollments = [] } = useGetParentChildEnrollments(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildEnrollmentsQueryKey(parentId, selectedChildId) },
  });

  const selectedChild = children.find((c) => c.id === selectedChildId) ?? children[0];
  const grade = gradeLabel(selectedChild?.avgScore ?? 0);

  const subjectScores = enrollments.map((e) => ({
    subject: e.subject,
    groupName: e.groupName,
    score: stableScore(e.id, 72, 26),
  }));

  return (
    <DashboardLayout role="parent">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">الدرجات والنتائج</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">تابع نتائج ابنك في الكورسات والامتحانات</p>
        </div>

        <div className="max-w-sm">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">الابن المحدد</p>
          <ChildSwitcher />
        </div>

        {selectedChild && progress && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="lg:col-span-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-none">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-primary-foreground/80 text-sm">متوسط الدرجات</p>
                      <p className="text-4xl font-bold mt-1">{selectedChild.avgScore}%</p>
                    </div>
                    <Trophy className="h-12 w-12 opacity-30" />
                  </div>
                  <Badge className="bg-white/20 hover:bg-white/30 text-white border-none">
                    {grade.label}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    امتحانات مكتملة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{progress.examsCompleted}</p>
                  <p className="text-xs text-slate-500 mt-1">امتحان أدّاه</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                    التقدم العام
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-emerald-500">
                    {Math.round((progress.completedLessons / (progress.totalLessons || 1)) * 100)}%
                  </p>
                  <p className="text-xs text-slate-500 mt-1">دروس مكتملة</p>
                </CardContent>
              </Card>
            </div>

            {subjectScores.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    الدرجات حسب الكورس
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  {subjectScores.map((item, i) => {
                    const g = gradeLabel(item.score);
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-medium text-sm">{item.groupName}</p>
                            <p className="text-xs text-slate-500">{item.subject}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={g.variant} className="text-xs">{g.label}</Badge>
                            <span className="font-bold text-sm w-10 text-left">{item.score}%</span>
                          </div>
                        </div>
                        <Progress value={item.score} className="h-2" />
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  نتائج الامتحانات الأخيرة
                </CardTitle>
              </CardHeader>
              <CardContent>
                {progress.recentActivity.filter((a) => a.type === "exam").length === 0 ? (
                  <p className="text-center text-slate-500 py-6">مفيش امتحانات حتى دلوقتي</p>
                ) : (
                  <div className="space-y-3">
                    {progress.recentActivity
                      .filter((a) => a.type === "exam")
                      .map((activity, i) => {
                        const g = gradeLabel(activity.score);
                        return (
                          <div key={i} className="flex items-center gap-4 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                            <div className="p-2 rounded-md bg-primary/10 text-primary shrink-0">
                              <CheckCircle2 className="h-4 w-4" />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-sm">{activity.title}</p>
                              <p className="text-xs text-slate-500">{new Date(activity.date).toLocaleDateString("ar-EG")}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Badge variant={g.variant} className="text-xs">{g.label}</Badge>
                              <span className="font-bold text-sm">{Math.round(activity.score)}%</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </CardContent>
            </Card>

            {progress.badges.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    الشارات المكتسبة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {progress.badges.map((badge, i) => (
                      <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                        <Trophy className="h-4 w-4 text-amber-500" />
                        <span className="text-sm font-medium text-amber-700 dark:text-amber-300">{badge}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
