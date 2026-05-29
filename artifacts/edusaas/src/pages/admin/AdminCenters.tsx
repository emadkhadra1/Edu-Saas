import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetCenters } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MoreHorizontal, Building, Building2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const PLAN_LABELS: Record<string, string> = {
  free: "مجاني",
  basic: "أساسي",
  pro: "احترافي",
  white_label: "وايت ليبل",
  starter: "ستارتر",
  professional: "احترافي",
  enterprise: "إنتربرايز",
};

const STATUS_LABELS: Record<string, string> = {
  active: "نشط",
  inactive: "غير نشط",
  pending: "قيد الانتظار",
  suspended: "موقوف",
};

export default function AdminCenters() {
  const [search, setSearch] = useState("");
  const { data: centers, isLoading } = useGetCenters({ search });

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">إدارة المراكز</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">إدارة المراكز التعليمية</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input 
                placeholder="ابحث عن مركز..." 
                className="pl-9 bg-white dark:bg-slate-900" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2">
              <Building2 className="h-4 w-4" /> إضافة مركز
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المركز</TableHead>
                <TableHead>المدينة</TableHead>
                <TableHead>الباقة</TableHead>
                <TableHead>عدد الفروع</TableHead>
                <TableHead>الإيرادات</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">جاري التحميل...</TableCell>
                </TableRow>
              ) : centers?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">لا توجد مراكز.</TableCell>
                </TableRow>
              ) : (
                centers?.map((center) => (
                  <TableRow key={center.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 rounded-md">
                          <AvatarImage src={center.logo} />
                          <AvatarFallback className="rounded-md"><Building className="h-4 w-4" /></AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium">{center.name}</span>
                          <span className="text-xs text-slate-500">{center.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{center.city}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {PLAN_LABELS[center.plan] ?? center.plan}
                      </Badge>
                    </TableCell>
                    <TableCell>{center.branchesCount}</TableCell>
                    <TableCell className="font-medium">{center.monthlyRevenue?.toLocaleString() ?? 0} ج.م</TableCell>
                    <TableCell>
                      <Badge variant={center.status === 'active' ? 'default' : 'secondary'} className={center.status === 'active' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                        {STATUS_LABELS[center.status] ?? center.status}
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
