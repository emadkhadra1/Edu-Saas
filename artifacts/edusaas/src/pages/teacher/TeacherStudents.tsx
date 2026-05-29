import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetTeacherStudents, useCreateStudent } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MoreHorizontal, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function TeacherStudents() {
  const teacherId = "t1";
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", grade: "", phone: "" });
  const { data: students, isLoading, refetch } = useGetTeacherStudents(teacherId);
  const createStudent = useCreateStudent();
  const { toast } = useToast();

  const statusLabel = (s: string) => s === 'active' ? 'نشط' : s === 'inactive' ? 'غير نشط' : s === 'pending' ? 'قيد الانتظار' : s;

  const filteredStudents = students?.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.grade) {
      toast({ title: "حقول ناقصة", description: "الاسم والبريد الإلكتروني والمرحلة مطلوبين.", variant: "destructive" });
      return;
    }
    createStudent.mutate(
      { data: { ...form, teacherId, nameAr: "" } },
      {
        onSuccess: () => {
          toast({ title: "تم إضافة الطالب", description: `${form.name} اتضاف لفصلك.` });
          setOpen(false);
          setForm({ name: "", email: "", grade: "", phone: "" });
          refetch();
        },
        onError: () => toast({ title: "خطأ", description: "تعذّر إضافة الطالب.", variant: "destructive" }),
      }
    );
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">طلابي</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">إدارة ومتابعة تقدم طلابك</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="ابحث في الطلاب..."
                className="pl-9 bg-white dark:bg-slate-900"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2" onClick={() => setOpen(true)}>
              <UserPlus className="h-4 w-4" /> إضافة طالب
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الطالب</TableHead>
                <TableHead>المرحلة</TableHead>
                <TableHead>الحضور</TableHead>
                <TableHead>متوسط الدرجات</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">جاري التحميل...</TableCell></TableRow>
              ) : filteredStudents?.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">لا يوجد طلاب.</TableCell></TableRow>
              ) : (
                filteredStudents?.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={student.avatar} />
                          <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium">{student.name}</span>
                          <span className="text-xs text-slate-500">{student.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{student.grade}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${student.attendanceRate! > 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${student.attendanceRate}%` }} />
                        </div>
                        <span className="text-sm">{student.attendanceRate}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{student.avgScore}%</TableCell>
                    <TableCell>
                      <Badge variant={student.status === 'active' ? 'default' : 'secondary'} className={student.status === 'active' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                        {statusLabel(student.status)}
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة طالب جديد</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>الاسم بالكامل *</Label>
              <Input placeholder="مثال: سارة محمد" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>البريد الإلكتروني *</Label>
              <Input type="email" placeholder="student@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>المرحلة *</Label>
              <Input placeholder="مثال: الصف الأول الثانوي" value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>رقم الهاتف</Label>
              <Input placeholder="+20 1X XXX XXXX" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={handleSubmit} disabled={createStudent.isPending}>
              {createStudent.isPending ? "جاري الإضافة..." : "إضافة الطالب"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
