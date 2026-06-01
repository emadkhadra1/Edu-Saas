import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetStudentPayments,
  getGetStudentPaymentsQueryKey,
  type StudentPaymentMethod,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Receipt, Wallet, Clock } from "lucide-react";
import { useLocation } from "wouter";
import { useRequireStudentId } from "@/lib/studentSession";

function formatEGP(amount: number | null | undefined): string {
  return `${Math.round(amount ?? 0).toLocaleString("en-US")} ج.م`;
}

const METHOD_LABELS: Record<StudentPaymentMethod, string> = {
  card: "بطاقة بنكية",
  vodafone_cash: "فودافون كاش",
  fawry: "فوري",
  meeza: "ميزة",
};

export default function StudentPayments() {
  const studentId = useRequireStudentId();
  const [, setLocation] = useLocation();
  const { data, isLoading } = useGetStudentPayments(studentId ?? "", {
    query: {
      enabled: !!studentId,
      queryKey: getGetStudentPaymentsQueryKey(studentId ?? ""),
    },
  });

  const payments = data ?? [];
  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);
  const pendingCount = payments.filter((p) => p.status !== "paid").length;

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">مدفوعاتي</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            سجل كل اشتراكاتك ومدفوعاتك في مكان واحد
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                <Wallet className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">إجمالي المدفوع</p>
                <p className="text-2xl font-bold">{formatEGP(totalPaid)}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">مستحقات معلّقة</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card
                key={i}
                className="h-20 animate-pulse bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <Receipt className="h-12 w-12 mx-auto mb-4 opacity-40" />
            <p className="font-semibold text-lg text-slate-700 dark:text-slate-300">
              لسه مفيش مدفوعات
            </p>
            <p className="text-sm mt-1">اشترك في كورس وهتلاقي مدفوعاتك هنا</p>
            <Button className="mt-4" onClick={() => setLocation("/student/groups")}>
              تصفح الكورسات
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((p) => {
              const paid = p.status === "paid";
              return (
                <Card key={p.id} className="border-slate-200 dark:border-slate-800">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold leading-tight truncate">
                        {p.groupName}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {p.month}
                        {p.method ? ` • ${METHOD_LABELS[p.method]}` : ""}
                      </p>
                    </div>
                    <div className="text-left shrink-0">
                      <p className="font-bold">{formatEGP(p.amount)}</p>
                      <Badge
                        variant={paid ? "default" : "secondary"}
                        className={
                          paid
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300"
                        }
                      >
                        {paid ? "مدفوع" : "معلّق"}
                      </Badge>
                    </div>
                    {paid ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="shrink-0"
                        onClick={() => setLocation(`/student/receipt/${p.id}`)}
                      >
                        الإيصال
                      </Button>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
