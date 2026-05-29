import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetExams } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, FileText, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function StudentExams() {
  const { data: exams, isLoading } = useGetExams({ status: "published" });

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Exams</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Upcoming assessments and past results / الاختبارات القادمة والنتائج السابقة</p>
        </div>

        <div className="space-y-8">
          {/* Upcoming */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" /> Pending Tasks
            </h2>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="h-32 animate-pulse bg-slate-100 dark:bg-slate-800" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {exams?.map((exam) => (
                  <Card key={exam.id} className="border-l-4 border-l-amber-500">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="uppercase text-[10px]">{exam.type}</Badge>
                        <span className="text-xs text-slate-500 font-medium">{exam.duration} mins</span>
                      </div>
                      <CardTitle className="text-lg">{exam.title}</CardTitle>
                      <p className="text-sm text-slate-500">{exam.subject}</p>
                    </CardHeader>
                    <CardFooter className="pt-2">
                      <Button className="w-full gap-2">
                        Start Exam
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Completed (Mock Data for display) */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Completed
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="opacity-80">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="secondary" className="uppercase text-[10px]">MCQ</Badge>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400">Score: 95%</Badge>
                  </div>
                  <CardTitle className="text-lg">Mid-term Physics</CardTitle>
                  <p className="text-sm text-slate-500">Mathematics • Submitted 2 days ago</p>
                </CardHeader>
                <CardFooter className="pt-2">
                  <Button variant="outline" className="w-full gap-2">
                    Review Answers
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
