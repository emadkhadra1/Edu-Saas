import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetExams } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Sparkles, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function TeacherExams() {
  const [search, setSearch] = useState("");
  const { data: exams, isLoading } = useGetExams({ teacherId: "t1" });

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
            <Button className="gap-2">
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
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">Loading...</TableCell>
                </TableRow>
              ) : exams?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">No exams found.</TableCell>
                </TableRow>
              ) : (
                exams?.map((exam) => (
                  <TableRow key={exam.id}>
                    <TableCell className="font-medium">{exam.title}</TableCell>
                    <TableCell>{exam.subject}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="uppercase text-xs">{exam.type}</Badge>
                    </TableCell>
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
    </DashboardLayout>
  );
}
