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

  const handleSubmit = () => {
    if (!form.title || !form.subject) {
      toast({ title: "Missing fields", description: "Title and subject are required.", variant: "destructive" });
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
          toast({ title: "Exam Created", description: `"${form.title}" has been saved as a draft.` });
          setOpen(false);
          setForm({ title: "", subject: "", type: "mcq", duration: "", totalMarks: "" });
          refetch();
        },
        onError: () => toast({ title: "Error", description: "Failed to create exam.", variant: "destructive" }),
      }
    );
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Exams & Quizzes</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage assessments / إدارة الاختبارات</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Search exams..."
                className="pl-9 bg-white dark:bg-slate-900"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Link href="/teacher/ai">
              <Button variant="outline" className="gap-2 text-primary border-primary hover:bg-primary/5">
                <Sparkles className="h-4 w-4" /> AI Gen
              </Button>
            </Link>
            <Button className="gap-2" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> New Exam
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Submissions</TableHead>
                <TableHead>Avg Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="h-24 text-center">Loading...</TableCell></TableRow>
              ) : exams?.filter(e => e.title.toLowerCase().includes(search.toLowerCase())).length === 0 ? (
                <TableRow><TableCell colSpan={8} className="h-24 text-center">No exams found.</TableCell></TableRow>
              ) : (
                exams?.filter(e => e.title.toLowerCase().includes(search.toLowerCase())).map((exam) => (
                  <TableRow key={exam.id}>
                    <TableCell className="font-medium">{exam.title}</TableCell>
                    <TableCell>{exam.subject}</TableCell>
                    <TableCell><Badge variant="secondary" className="uppercase text-xs">{exam.type}</Badge></TableCell>
                    <TableCell>{exam.duration}m</TableCell>
                    <TableCell>{exam.submissionsCount ?? 0}</TableCell>
                    <TableCell>{exam.avgScore ? `${exam.avgScore}%` : '-'}</TableCell>
                    <TableCell>
                      <Badge variant={exam.status === 'published' ? 'default' : 'outline'} className={exam.status === 'published' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                        {exam.status}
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
            <DialogTitle>Create New Exam / إنشاء اختبار جديد</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>Exam Title *</Label>
              <Input placeholder="e.g. Mid-term Algebra Exam" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>Subject *</Label>
              <Input placeholder="e.g. Mathematics" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-1.5">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mcq">MCQ</SelectItem>
                    <SelectItem value="essay">Essay</SelectItem>
                    <SelectItem value="mixed">Mixed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Duration (min)</Label>
                <Input type="number" placeholder="60" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>Total Marks</Label>
                <Input type="number" placeholder="100" value={form.totalMarks} onChange={e => setForm(f => ({ ...f, totalMarks: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={createExam.isPending}>
              {createExam.isPending ? "Creating..." : "Create Exam"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
