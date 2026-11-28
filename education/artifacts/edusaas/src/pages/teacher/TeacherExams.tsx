import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetExams, useCreateExam } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Sparkles, MoreHorizontal } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function TeacherExams() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", subject: "", type: "mcq", duration: "", totalMarks: "" });
  const { data: exams, isLoading, refetch } = useGetExams({ teacherId: "t1" });
  const createExam = useCreateExam();
  const { toast } = useToast();

  const typeLabel = (t: string) => t === 'mcq' ? 'اختيار من متعدد' : t === 'essay' ? 'مقالي' : t === 'mixed' ? 'مختلط' : t;
  const statusLabel = (s: string) => s === 'published' ? 'منشور' : s === 'draft' ? 'مسودة' : s === 'closed' ? 'مغلق' : s;

  const handleSubmit = () => {
    if (!form.title || !form.subject) {
      toast({ title: "حقول ناقصة", description: "العنوان والمادة مطلوبين.", variant: "destructive" });
      return;
    }
    createExam.mutate(
      {
        data: {
          title: form.title,
          subject: form.subject,
          type: form.type as "mcq" | "essay" | "mixed",
          teacherId: "t1",
          duration: Number(form.duration) || 60,
          totalMarks: Number(form.totalMarks) || 100,
        }
      },
      {
        onSuccess: () => {
          toast({ title: "تم إنشاء الامتحان", description: `الامتحان "${form.title}" اتحفظ كمسودة.` });
          setOpen(false);
          setForm({ title: "", subject: "", type: "mcq", duration: "", totalMarks: "" });
          refetch();
        },
        onError: () => toast({ title: "خطأ", description: "تعذّر إنشاء الامتحان.", variant: "destructive" }),
      }
    );
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">الامتحانات والاختبارات</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">إدارة الاختبارات</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="ابحث في الامتحانات..."
                className="pl-9 bg-white dark:bg-slate-900"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Link href="/teacher/ai">
              <Button variant="outline" className="gap-2 text-primary border-primary hover:bg-primary/5">
                <Sparkles className="h-4 w-4" /> توليد بالذكاء الاصطناعي
              </Button>
            </Link>
            <Button className="gap-2" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> امتحان جديد
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>العنوان</TableHead>
                <TableHead>المادة</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>المدة</TableHead>
                <TableHead>التسليمات</TableHead>
                <TableHead>متوسط الدرجات</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="h-24 text-center">جاري التحميل...</TableCell></TableRow>
              ) : exams?.filter(e => e.title.toLowerCase().includes(search.toLowerCase())).length === 0 ? (
                <TableRow><TableCell colSpan={8} className="h-24 text-center">لا توجد امتحانات.</TableCell></TableRow>
              ) : (
                exams?.filter(e => e.title.toLowerCase().includes(search.toLowerCase())).map((exam) => (
                  <TableRow key={exam.id}>
                    <TableCell className="font-medium">{exam.title}</TableCell>
                    <TableCell>{exam.subject}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-xs">{typeLabel(exam.type)}</Badge></TableCell>
                    <TableCell>{exam.duration} د</TableCell>
                    <TableCell>{exam.submissionsCount ?? 0}</TableCell>
                    <TableCell>{exam.avgScore ? `${exam.avgScore}%` : '-'}</TableCell>
                    <TableCell>
                      <Badge variant={exam.status === 'published' ? 'default' : 'outline'} className={exam.status === 'published' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                        {statusLabel(exam.status)}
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
            <DialogTitle>إنشاء امتحان جديد</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>عنوان الامتحان *</Label>
              <Input placeholder="مثال: امتحان نصف الترم - الجبر" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>المادة *</Label>
              <Input placeholder="مثال: الرياضيات" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-1.5">
                <Label>النوع</Label>
                <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mcq">اختيار من متعدد</SelectItem>
                    <SelectItem value="essay">مقالي</SelectItem>
                    <SelectItem value="mixed">مختلط</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>المدة (دقيقة)</Label>
                <Input type="number" placeholder="60" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>الدرجة الكلية</Label>
                <Input type="number" placeholder="100" value={form.totalMarks} onChange={e => setForm(f => ({ ...f, totalMarks: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={handleSubmit} disabled={createExam.isPending}>
              {createExam.isPending ? "جاري الإنشاء..." : "إنشاء الامتحان"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
