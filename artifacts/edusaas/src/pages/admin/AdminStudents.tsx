import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetStudents, useCreateStudent } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Search, MoreHorizontal, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function AdminStudents() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", grade: "", phone: "", parentName: "", parentPhone: "" });
  const { data: students, isLoading, refetch } = useGetStudents({ search });
  const createStudent = useCreateStudent();
  const { toast } = useToast();

  const handleCreate = () => {
    if (!form.name || !form.email || !form.grade) {
      toast({ title: "Missing fields", description: "Name, email and grade are required.", variant: "destructive" });
      return;
    }
    createStudent.mutate(
      { data: { name: form.name, email: form.email, grade: form.grade, phone: form.phone, parentName: form.parentName, parentPhone: form.parentPhone, nameAr: "" } },
      {
        onSuccess: () => {
          toast({ title: "Student Added", description: `${form.name} has been registered on the platform.` });
          setOpen(false);
          setForm({ name: "", email: "", grade: "", phone: "", parentName: "", parentPhone: "" });
          refetch();
        },
        onError: () => toast({ title: "Error", description: "Failed to add student.", variant: "destructive" }),
      }
    );
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Students Management</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage all students / إدارة جميع الطلاب</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Search students..."
                className="pl-9 bg-white dark:bg-slate-900"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2" onClick={() => setOpen(true)}>
              <UserPlus className="h-4 w-4" /> Add Student
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead>Avg Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">Loading...</TableCell></TableRow>
              ) : students?.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">No students found.</TableCell></TableRow>
              ) : (
                students?.map((student) => (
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
                        {student.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => toast({ title: student.name, description: `${student.grade} · ${student.email}` })}>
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
            <DialogTitle>Add New Student / تسجيل طالب جديد</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>Full Name *</Label>
              <Input placeholder="e.g. Sara Al-Mutairi" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>Email *</Label>
              <Input type="email" placeholder="student@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Grade *</Label>
                <Input placeholder="e.g. Grade 10" value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>Phone</Label>
                <Input placeholder="+966 5X XXX XXXX" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Parent Name</Label>
                <Input placeholder="Parent full name" value={form.parentName} onChange={e => setForm(f => ({ ...f, parentName: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>Parent Phone</Label>
                <Input placeholder="+966 5X XXX XXXX" value={form.parentPhone} onChange={e => setForm(f => ({ ...f, parentPhone: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createStudent.isPending}>
              {createStudent.isPending ? "Adding..." : "Add Student"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
