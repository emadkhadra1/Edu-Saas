import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetAssignments, useCreateAssignment } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, MoreHorizontal } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function TeacherAssignments() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", subject: "", description: "", dueDate: "", maxScore: "10" });
  const { data: assignments, isLoading, refetch } = useGetAssignments({ teacherId: "t1" });
  const createAssignment = useCreateAssignment();
  const { toast } = useToast();

  const statusLabel = (s: string) => s === 'active' ? 'نشط' : s === 'closed' ? 'مغلق' : s === 'draft' ? 'مسودة' : s;

  const handleSubmit = () => {
    if (!form.title || !form.subject || !form.dueDate) {
      toast({ title: "حقول ناقصة", description: "العنوان والمادة وتاريخ التسليم مطلوبين.", variant: "destructive" });
      return;
    }
    createAssignment.mutate(
      {
        data: {
          title: form.title,
          subject: form.subject,
          description: form.description,
          teacherId: "t1",
          dueDate: form.dueDate,
          maxScore: Number(form.maxScore) || 10,
        }
      },
      {
        onSuccess: () => {
          toast({ title: "تم إنشاء الواجب", description: `الواجب "${form.title}" أصبح متاح للطلاب.` });
          setOpen(false);
          setForm({ title: "", subject: "", description: "", dueDate: "", maxScore: "10" });
          refetch();
        },
        onError: () => toast({ title: "خطأ", description: "تعذّر إنشاء الواجب.", variant: "destructive" }),
      }
    );
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">الواجبات</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">الواجبات والمشاريع</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="ابحث في الواجبات..."
                className="pl-9 bg-white dark:bg-slate-900"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> واجب جديد
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>العنوان</TableHead>
                <TableHead>المادة</TableHead>
                <TableHead>تاريخ التسليم</TableHead>
                <TableHead>نسبة التسليم</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">جاري التحميل...</TableCell></TableRow>
              ) : assignments?.filter(a => a.title.toLowerCase().includes(search.toLowerCase())).length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">لا توجد واجبات.</TableCell></TableRow>
              ) : (
                assignments?.filter(a => a.title.toLowerCase().includes(search.toLowerCase())).map((assignment) => {
                  const submitRate = Math.round((assignment.submissionsCount / Math.max(1, assignment.totalStudents)) * 100);
                  return (
                    <TableRow key={assignment.id}>
                      <TableCell>
                        <div className="font-medium">{assignment.title}</div>
                        {assignment.maxScore && <div className="text-xs text-slate-500 mt-0.5">الدرجة الكلية: {assignment.maxScore}</div>}
                      </TableCell>
                      <TableCell>{assignment.subject}</TableCell>
                      <TableCell>
                        <span className={new Date(assignment.dueDate) < new Date() ? "text-red-500 font-medium" : ""}>
                          {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={submitRate} className="w-16 h-2" />
                          <span className="text-sm">{submitRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={assignment.status === 'active' ? 'default' : 'secondary'} className={assignment.status === 'active' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                          {statusLabel(assignment.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>واجب جديد</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>العنوان *</Label>
              <Input placeholder="مثال: تمارين الفصل الثالث" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>المادة *</Label>
              <Input placeholder="مثال: الرياضيات" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>الوصف</Label>
              <Textarea placeholder="تعليمات للطلاب..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>تاريخ التسليم *</Label>
                <Input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>الدرجة الكلية</Label>
                <Input type="number" placeholder="10" value={form.maxScore} onChange={e => setForm(f => ({ ...f, maxScore: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={handleSubmit} disabled={createAssignment.isPending}>
              {createAssignment.isPending ? "جاري الإنشاء..." : "إنشاء الواجب"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
