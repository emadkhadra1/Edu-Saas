import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetTeacherById,
  useGetTeacherEarnings,
  useGetCenterEarnings,
  getGetCenterEarningsQueryKey,
  type PayoutEntry,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Wallet,
  TrendingUp,
  Percent,
  CheckCircle2,
  Clock,
  Building2,
  User,
} from "lucide-react";

const TEACHER_ID = "t1";

function formatEGP(amount: number | null | undefined): string {
  return `${Math.round(amount ?? 0).toLocaleString("en-US")} ج.م`;
}

export default function TeacherEarnings() {
  const teacher = useGetTeacherById(TEACHER_ID);
  const centerId = teacher.data?.centerId || "";

  const earnings = useGetTeacherEarnings(TEACHER_ID);
  const centerEarnings = useGetCenterEarnings(centerId, {
    query: {
      enabled: !!centerId,
      queryKey: getGetCenterEarningsQueryKey(centerId),
    },
  });

  const e = earnings.data;

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">محفظة المستحقات</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            تابع مستحقاتك من اشتراكات الطلاب — المنصة بتجمع المبلغ وبتحوّله ليك
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="الرصيد المستحق"
            value={formatEGP(e?.pendingBalance)}
            icon={Wallet}
            tone="amber"
          />
          <StatCard
            label="تم تحويله"
            value={formatEGP(e?.settledTotal)}
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="إجمالي صافي الأرباح"
            value={formatEGP(e?.netTotal)}
            icon={TrendingUp}
            tone="primary"
          />
          <StatCard
            label="عمولة المنصة"
            value={`${Math.round((e?.commissionRate ?? 0) * 100)}%`}
            sub={formatEGP(e?.commissionTotal)}
            icon={Percent}
            tone="slate"
          />
        </div>

        <Tabs defaultValue="teacher" className="w-full">
          <TabsList>
            <TabsTrigger value="teacher" className="gap-2">
              <User className="h-4 w-4" />
              مستحقاتي
            </TabsTrigger>
            {centerId ? (
              <TabsTrigger value="center" className="gap-2">
                <Building2 className="h-4 w-4" />
                محفظة المركز
              </TabsTrigger>
            ) : null}
          </TabsList>

          <TabsContent value="teacher" className="mt-6">
            <TransactionsCard
              title="حركة المستحقات"
              loading={earnings.isLoading}
              transactions={e?.transactions ?? []}
            />
          </TabsContent>

          {centerId ? (
            <TabsContent value="center" className="mt-6 space-y-4">
              <Card>
                <CardContent className="p-6 grid gap-4 sm:grid-cols-3">
                  <MiniStat
                    label="رصيد المركز المستحق"
                    value={formatEGP(centerEarnings.data?.pendingBalance)}
                  />
                  <MiniStat
                    label="إجمالي صافي المركز"
                    value={formatEGP(centerEarnings.data?.netTotal)}
                  />
                  <MiniStat
                    label="عدد المدرسين"
                    value={`${centerEarnings.data?.teachersCount ?? 0}`}
                  />
                </CardContent>
              </Card>
              <TransactionsCard
                title="حركة مستحقات المركز"
                loading={centerEarnings.isLoading}
                transactions={centerEarnings.data?.transactions ?? []}
                showTeacher
              />
            </TabsContent>
          ) : null}
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: typeof Wallet;
  tone: "amber" | "emerald" | "primary" | "slate";
}) {
  const toneClasses: Record<typeof tone, string> = {
    amber: "bg-amber-100 dark:bg-amber-900/40 text-amber-600",
    emerald: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600",
    primary: "bg-primary/10 text-primary",
    slate: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
  };
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-slate-500">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">{value}</div>
          {sub ? <p className="text-xs text-slate-400 mt-1">{sub}</p> : null}
        </div>
        <div
          className={`h-10 w-10 rounded-lg flex items-center justify-center ${toneClasses[tone]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}

function TransactionsCard({
  title,
  loading,
  transactions,
  showTeacher,
}: {
  title: string;
  loading: boolean;
  transactions: PayoutEntry[];
  showTeacher?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Wallet className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="font-semibold">لسه مفيش مستحقات</p>
            <p className="text-sm mt-1">هتظهر هنا أول ما الطلاب يشتركوا</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((t) => {
              const settled = t.status === "settled";
              return (
                <div
                  key={t.id}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 p-3"
                >
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    {settled ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Clock className="h-4 w-4 text-amber-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm leading-tight truncate">
                      {t.groupName}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {t.studentName}
                      {showTeacher ? ` • ${t.teacherName}` : ""} • {t.createdAt}
                    </p>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="font-bold text-sm">{formatEGP(t.netAmount)}</p>
                    <p className="text-[11px] text-slate-400">
                      من {formatEGP(t.grossAmount)}
                    </p>
                  </div>
                  <Badge
                    variant="secondary"
                    className={
                      settled
                        ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300"
                    }
                  >
                    {settled ? "تم التحويل" : "مستحق"}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
