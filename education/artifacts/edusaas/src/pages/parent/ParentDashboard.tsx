import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetParentChildren,
  useGetParentChildProgress,
  useGetParentChildPayments,
  useListParentNotifications,
  getGetParentChildrenQueryKey,
  getGetParentChildProgressQueryKey,
  getGetParentChildPaymentsQueryKey,
  getListParentNotificationsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Trophy, CreditCard, Bell, TrendingUp, BookOpen, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { useRequireParentSession } from "@/lib/parentSession";

export default function ParentDashboard() {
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

  const { data: payments = [] } = useGetParentChildPayments(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildPaymentsQueryKey(parentId, selectedChildId) },
  });

  const { data: notifications = [] } = useListParentNotifications(parentId, {
    query: { enabled: !!parentId, queryKey: getListParentNotificationsQueryKey(parentId) },
  });

  const selectedChild = children.find((c) => c.id === selectedChildId) ?? children[0];
  const unreadCount = notifications.filter((n) => !n.read).length;
  const paidPayments = payments.filter((p) => p.status === "paid");
  const pendingPayments = payments.filter((p) => p.status === "pending");
  const totalPaid = paidPayments.reduce((sum, p) => sum + p.amount, 0);
  const lessonPct = progress && progress.totalLessons
    ? Math.round((progress.completedLessons / progress.totalLessons) * 100)
    : 0;

  return (
    <DashboardLayout role="parent">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">بوابة ولي الأمر</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">تابع أداء ابنك ونشاطه</p>
        </div>

        <div className="max-w-sm">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">الابن المحدد</p>
          <ChildSwitcher />
        </div>

        {selectedChild && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">نسبة الحضور</CardTitle>
                <Users className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {selectedChild.attendanceRate}%
                </div>
                <Progress value={selectedChild.attendanceRate} className="mt-2 h-1.5 bg-blue-200 dark:bg-blue-900" />
              </CardContent>
            </Card>

            <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-300">متوسط الدرجات</CardTitle>
                <Trophy className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  {selectedChild.avgScore}%
                </div>
                <Progress value={selectedChild.avgScore} className="mt-2 h-1.5 bg-emerald-200 dark:bg-emerald-900" />
              </CardContent>
            </Card>

            <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-amber-700 dark:text-amber-300">المدفوعات</CardTitle>
                <CreditCard className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                  {totalPaid.toLocaleString("ar-EG")} ج.م
                </div>
                {pendingPayments.length > 0 && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                    {pendingPayments.length} دفعة معلقة
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/30">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-violet-700 dark:text-violet-300">الإشعارات</CardTitle>
                <Bell className="h-4 w-4 text-violet-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-violet-700 dark:text-violet-300">
                  {unreadCount}
                </div>
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">غير مقروءة</p>
              </CardContent>
            </Card>
          </div>
        )}

        {progress && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  تقدم الدراسة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">الدروس المكتملة</span>
                    <span className="text-slate-500">{progress.completedLessons} / {progress.totalLessons}</span>
                  </div>
                  <Progress value={lessonPct} className="h-2" />
                  <p className="text-xs text-slate-500 mt-1">{lessonPct}% مكتمل</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 text-center">
                    <p className="text-2xl font-bold text-primary">{progress.examsCompleted}</p>
                    <p className="text-xs text-slate-500 mt-1">امتحانات مكتملة</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 text-center">
                    <p className="text-2xl font-bold text-amber-500">{progress.streak}</p>
                    <p className="text-xs text-slate-500 mt-1">يوم متواصل</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  آخر النشاطات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {progress.recentActivity.slice(0, 4).map((activity, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900">
                      <div className={`p-2 rounded-md shrink-0 ${activity.type === "exam" ? "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400" : "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400"}`}>
                        {activity.type === "exam" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{activity.title}</p>
                        <p className="text-xs text-slate-500">{new Date(activity.date).toLocaleDateString("ar-EG")}</p>
                      </div>
                      {activity.score > 0 && (
                        <Badge variant="secondary" className="shrink-0 text-xs">{Math.round(activity.score)}%</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {children.length > 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                ملخص الأبناء
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {children.map((child) => (
                  <div key={child.id} className={`p-4 rounded-lg border-2 transition-colors ${child.id === selectedChildId ? "border-primary bg-primary/5" : "border-slate-200 dark:border-slate-700"}`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {child.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold">{child.name}</p>
                        <p className="text-xs text-slate-500">{child.grade}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-center">
                        <p className="text-lg font-bold text-blue-600">{child.attendanceRate}%</p>
                        <p className="text-xs text-slate-500">الحضور</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-emerald-600">{child.avgScore}%</p>
                        <p className="text-xs text-slate-500">المتوسط</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
