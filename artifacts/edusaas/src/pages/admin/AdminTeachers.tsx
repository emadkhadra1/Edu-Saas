import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetTeachers, useUpdateTeacher, useCreateTeacher } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Search, MoreHorizontal, CheckCircle2, XCircle, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const PLAN_LABELS: Record<string, string> = {
  free: "مجاني",
  basic: "أساسي",
  pro: "احترافي",
  white_label: "وايت ليبل",
};

const STATUS_LABELS: Record<string, string> = {
  active: "نشط",
  inactive: "غير نشط",
  pending: "قيد الانتظار",
  suspended: "موقوف",
};

export default function AdminTeachers() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", phone: "", plan: "basic" });
  const { data: teachers, isLoading, refetch } = useGetTeachers({ search });
  const updateTeacher = useUpdateTeacher();
  const createTeacher = useCreateTeacher();
  const { toast } = useToast();

  const handleStatusChange = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    updateTeacher.mutate({ id, data: { status: newStatus } }, {
      onSuccess: () => {
        toast({ title: "تم تحديث الحالة", description: "تم تحديث حالة المعلم." });
        refetch();
      }
    });
  };

  const handleCreate = () => {
    if (!form.name || !form.email || !form.subject) {
      toast({ title: "حقول ناقصة", description: "الاسم والبريد والمادة مطلوبين.", variant: "destructive" });
      return;
    }
    createTeacher.mutate(
      { data: { name: form.name, email: form.email, subject: form.subject, phone: form.phone, plan: form.plan as "free" | "basic" | "pro" | "white_label" } },
      {
        onSuccess: () => {
          toast({ title: "تم إضافة المعلم", description: `تم إضافة ${form.name} للمنصة.` });
          setOpen(false);
          setForm({ name: "", email: "", subject: "", phone: "", plan: "basic" });
          refetch();
        },
        onError: () => toast({ title: "حصل خطأ", description: "فشلت عملية إضافة المعلم.", variant: "destructive" }),
      }
    );
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">إدارة المعلمين</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">إدارة معلمين المنصة</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="ابحث عن معلم..."
                className="pl-9 bg-white dark:bg-slate-900"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2" onClick={() => setOpen(true)}>
              <UserPlus className="h-4 w-4" /> إضافة معلم
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المعلم</TableHead>
                <TableHead>المادة</TableHead>
                <TableHead>الباقة</TableHead>
                <TableHead>عدد الطلاب</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">جاري التحميل...</TableCell></TableRow>
              ) : teachers?.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">لا يوجد معلمين.</TableCell></TableRow>
              ) : (
                teachers?.map((teacher) => (
                  <TableRow key={teacher.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={teacher.avatar} />
                          <AvatarFallback>{teacher.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium">{teacher.name}</span>
                          <span className="text-xs text-slate-500">{teacher.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{teacher.subject}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{PLAN_LABELS[teacher.plan] ?? teacher.plan}</Badge>
                    </TableCell>
                    <TableCell>{teacher.studentsCount}</TableCell>
                    <TableCell>
                      <Badge variant={teacher.status === 'active' ? 'default' : 'secondary'} className={teacher.status === 'active' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                        {STATUS_LABELS[teacher.status] ?? teacher.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>إجراءات</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => toast({ title: teacher.name, description: `${teacher.subject} · ${teacher.email}` })}>
                            عرض الملف الشخصي
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(teacher.id, teacher.status)}>
                            {teacher.status === 'active' ? (
                              <><XCircle className="mr-2 h-4 w-4" /> إيقاف المعلم</>
                            ) : (
                              <><CheckCircle2 className="mr-2 h-4 w-4 text-emerald-500" /> تفعيل المعلم</>
                            )}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة معلم جديد</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>الاسم بالكامل *</Label>
              <Input placeholder="مثال: أحمد محمد" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>البريد الإلكتروني *</Label>
              <Input type="email" placeholder="teacher@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>المادة *</Label>
              <Input placeholder="مثال: رياضيات" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>رقم الموبايل</Label>
                <Input placeholder="01X XXXX XXXX" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>الباقة</Label>
                <Select value={form.plan} onValueChange={v => setForm(f => ({ ...f, plan: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">مجاني</SelectItem>
                    <SelectItem value="basic">أساسي</SelectItem>
                    <SelectItem value="pro">احترافي</SelectItem>
                    <SelectItem value="white_label">وايت ليبل</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={handleCreate} disabled={createTeacher.isPending}>
              {createTeacher.isPending ? "جاري الإضافة..." : "إضافة المعلم"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
