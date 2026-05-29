import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetSubscriptions } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATUS_LABELS: Record<string, string> = {
  active: "نشط",
  expired: "منتهي",
  cancelled: "ملغي",
  pending: "قيد الانتظار",
  trial: "تجريبي",
};

const USER_TYPE_LABELS: Record<string, string> = {
  teacher: "معلم",
  center: "مركز",
  student: "طالب",
};

export default function AdminSubscriptions() {
  const { data: subscriptions, isLoading } = useGetSubscriptions();

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">الاشتراكات</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">إدارة الاشتراكات الفعالة والمنتهية</p>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المستخدم</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>الباقة</TableHead>
                <TableHead>المبلغ</TableHead>
                <TableHead>تاريخ البدء</TableHead>
                <TableHead>تاريخ الانتهاء</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">جاري التحميل...</TableCell>
                </TableRow>
              ) : subscriptions?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">لا توجد اشتراكات.</TableCell>
                </TableRow>
              ) : (
                subscriptions?.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">{sub.userName}</TableCell>
                    <TableCell>{USER_TYPE_LABELS[sub.userType] ?? sub.userType}</TableCell>
                    <TableCell>{sub.planName}</TableCell>
                    <TableCell>{sub.amount} {sub.currency}</TableCell>
                    <TableCell>{new Date(sub.startDate).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(sub.endDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant={sub.status === 'active' ? 'default' : sub.status === 'expired' ? 'destructive' : 'secondary'} className={sub.status === 'active' ? 'bg-emerald-500' : ''}>
                        {STATUS_LABELS[sub.status] ?? sub.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}
