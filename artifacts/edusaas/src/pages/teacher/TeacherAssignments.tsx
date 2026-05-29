import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetAssignments } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { Progress } from "@/components/ui/progress";

export default function TeacherAssignments() {
  const [search, setSearch] = useState("");
  const { data: assignments, isLoading } = useGetAssignments({ teacherId: "t1" });

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Homework and projects / الواجبات والمشاريع</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input 
                placeholder="Search assignments..." 
                className="pl-9 bg-white dark:bg-slate-900" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> New Assignment
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Submission Rate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">Loading...</TableCell>
                </TableRow>
              ) : assignments?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">No assignments found.</TableCell>
                </TableRow>
              ) : (
                assignments?.map((assignment) => {
                  const submitRate = Math.round((assignment.submissionsCount / Math.max(1, assignment.totalStudents)) * 100);
                  
                  return (
                    <TableRow key={assignment.id}>
                      <TableCell>
                        <div className="font-medium">{assignment.title}</div>
                        {assignment.maxScore && <div className="text-xs text-slate-500 mt-0.5">Max Score: {assignment.maxScore}</div>}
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
                          <span className="text-sm">{submitRate}% ({assignment.submissionsCount}/{assignment.totalStudents})</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={assignment.status === 'active' ? 'default' : 'secondary'} className={assignment.status === 'active' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                          {assignment.status}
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
    </DashboardLayout>
  );
}
