import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetParentChildren,
  useGetParentChildPayments,
  useGetParentChildEnrollments,
  getGetParentChildrenQueryKey,
  getGetParentChildPaymentsQueryKey,
  getGetParentChildEnrollmentsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle2, Clock, BookOpen } from "lucide-react";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { useRequireParentSession } from "@/lib/parentSession";

export default function ParentPayments() {
  const session = useRequireParentSession();
  const parentId = session?.id ?? "";
  const selectedChildId = session?.selectedChildId ?? "";
  const enabled = !!parentId && !!selectedChildId;

  const { data: children = [] } = useGetParentChildren(parentId, {
    query: { enabled: !!parentId, queryKey: getGetParentChildrenQueryKey(parentId) },
  });

  const { data: payments = [] } = useGetParentChildPayments(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildPaymentsQueryKey(parentId, selectedChildId) },
  });

  const { data: enrollments = [] } = useGetParentChildEnrollments(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildEnrollmentsQueryKey(parentId, selectedChildId) },
  });

  const selectedChild = children.find((c) => c.id === selectedChildId) ?? children[0];
  const paidPayments = payments.filter((p) => p.status === "paid");
  const pendingPayments = payments.filter((p) => p.status === "pending");
  const totalPaid = paidPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalPending = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <DashboardLayout role="parent">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">سجل المدفوعات</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">تابع مدفوعات الكورسات الخاصة بابنك</p>
        </div>

        <div className="max-w-sm">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">الابن المحدد</p>
          <ChildSwitcher />
        </div>

        {selectedChild && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    إجمالي المدفوع
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                    {totalPaid.toLocaleString("ar-EG")} ج.م
                  </p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">{paidPayments.length} دفعة مكتملة</p>
                </CardContent>
              </Card>

              <Card className={pendingPayments.length > 0 ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800" : ""}>
                <CardHeader className="pb-2">
                  <CardTitle className={`text-sm font-medium flex items-center gap-2 ${pendingPayments.length > 0 ? "text-amber-700 dark:text-amber-300" : "text-slate-500"}`}>
                    <Clock className="h-4 w-4" />
                    دفعات معلقة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className={`text-2xl font-bold ${pendingPayments.length > 0 ? "text-amber-700 dark:text-amber-300" : ""}`}>
                    {totalPending.toLocaleString("ar-EG")} ج.م
                  </p>
                  <p className={`text-xs mt-1 ${pendingPayments.length > 0 ? "text-amber-600 dark:text-amber-400" : "text-slate-500"}`}>
                    {pendingPayments.length} دفعة معلقة
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    الكورسات المشترك فيها
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{enrollments.length}</p>
                  <p className="text-xs text-slate-500 mt-1">كورس نشط</p>
                </CardContent>
              </Card>
            </div>

            {enrollments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    الكورسات المشترك فيها
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {enrollments.map((e) => (
                      <div key={e.id} className="flex items-center gap-4 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                        <div className="p-2 rounded-md bg-primary/10 text-primary shrink-0">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{e.groupName}</p>
                          <p className="text-xs text-slate-500">{e.teacherName} • {e.subject}</p>
                        </div>
                        <Badge variant="secondary" className="shrink-0 text-xs">نشط</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  سجل المدفوعات الكامل
                </CardTitle>
              </CardHeader>
              <CardContent>
                {payments.length === 0 ? (
                  <p className="text-center text-slate-500 py-6">مفيش مدفوعات مسجلة دلوقتي</p>
                ) : (
                  <div className="space-y-3">
                    {payments
                      .slice()
                      .sort((a, b) => (a.paidAt ?? "").localeCompare(b.paidAt ?? "") * -1)
                      .map((payment) => (
                        <div key={payment.id} className="flex items-center gap-4 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                          <div className={`p-2 rounded-md shrink-0 ${payment.status === "paid" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400" : "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400"}`}>
                            {payment.status === "paid" ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm">{payment.groupName}</p>
                            <p className="text-xs text-slate-500">{payment.month}</p>
                            {payment.paidAt && (
                              <p className="text-xs text-slate-400">
                                تم الدفع: {new Date(payment.paidAt).toLocaleDateString("ar-EG")}
                              </p>
                            )}
                          </div>
                          <div className="text-left shrink-0">
                            <p className="font-bold text-sm">{payment.amount.toLocaleString("ar-EG")} ج.م</p>
                            <Badge
                              variant={payment.status === "paid" ? "secondary" : "outline"}
                              className={`text-xs mt-1 ${payment.status === "paid" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "text-amber-600 border-amber-300"}`}
                            >
                              {payment.status === "paid" ? "مدفوع" : "معلق"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
