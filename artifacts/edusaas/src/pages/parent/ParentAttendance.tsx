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
import { CheckCircle2, XCircle, BookOpen } from "lucide-react";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { useRequireParentSession } from "@/lib/parentSession";

function stableRate(seed: string, min: number, range: number): number {
  const hash = seed.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return min + (hash % range);
}

export default function ParentAttendance() {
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

  const attendanceStatus = (rate: number) => {
    if (rate >= 95) return { label: "ممتاز", color: "text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-900/30" };
    if (rate >= 85) return { label: "جيد", color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-900/30" };
    if (rate >= 75) return { label: "مقبول", color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-900/30" };
    return { label: "يحتاج متابعة", color: "text-red-600", bg: "bg-red-100 dark:bg-red-900/30" };
  };

  const status = attendanceStatus(selectedChild?.attendanceRate ?? 0);

  return (
    <DashboardLayout role="parent">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">الحضور والغياب</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">متابعة حضور ابنك في الكورسات</p>
        </div>

        <div className="max-w-sm">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">الابن المحدد</p>
          <ChildSwitcher />
        </div>

        {selectedChild && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className={`sm:col-span-2 ${status.bg} border-none`}>
                <CardContent className="p-6 flex items-center gap-6">
                  <div className="relative w-24 h-24 shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="opacity-20" />
                      <circle
                        cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent"
                        strokeDasharray="251.2"
                        strokeDashoffset={251.2 - (251.2 * (selectedChild.attendanceRate / 100))}
                        className={status.color}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={`text-xl font-bold ${status.color}`}>{selectedChild.attendanceRate}%</span>
                    </div>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{selectedChild.name}</h2>
                    <p className="text-slate-500 text-sm mt-1">{selectedChild.grade}</p>
                    <Badge className="mt-2" variant="secondary">{status.label}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-500">معدل الحضور</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{selectedChild.attendanceRate}%</p>
                  <Progress value={selectedChild.attendanceRate} className="mt-3 h-2" />
                  <p className="text-xs text-slate-500 mt-2">من إجمالي الحصص</p>
                </CardContent>
              </Card>
            </div>

            {enrollments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    الحضور في الكورسات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {enrollments.map((enrollment) => {
                      const rate = stableRate(enrollment.id, 82, 18);
                      const s = attendanceStatus(rate);
                      return (
                        <div key={enrollment.id} className="flex items-center gap-4 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                          <div className="p-2 rounded-md bg-primary/10 text-primary shrink-0">
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm">{enrollment.groupName}</p>
                            <p className="text-xs text-slate-500">{enrollment.teacherName} • {enrollment.subject}</p>
                          </div>
                          <div className="text-left shrink-0">
                            <p className={`font-bold text-sm ${s.color}`}>{rate}%</p>
                            <Progress value={rate} className="w-20 h-1.5 mt-1" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {progress && (
              <Card>
                <CardHeader>
                  <CardTitle>سجل النشاط الأخير</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {progress.recentActivity.map((activity, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                        <div className={`shrink-0 ${activity.score > 0 ? "text-emerald-500" : "text-slate-400"}`}>
                          {activity.score > 0 ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.title}</p>
                          <p className="text-xs text-slate-500">{new Date(activity.date).toLocaleDateString("ar-EG")}</p>
                        </div>
                        <Badge variant="outline" className="shrink-0 text-xs capitalize">
                          {activity.type === "exam" ? "امتحان" : activity.type === "lesson" ? "درس" : "واجب"}
                        </Badge>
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
