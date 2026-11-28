import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetExams, getGetExamsQueryKey } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useRequireStudentId } from "@/lib/studentSession";

const EXAM_TYPE_LABELS: Record<string, string> = {
  mcq: "اختيار من متعدد",
  essay: "مقالي",
  mixed: "مختلط",
};

export default function StudentExams() {
  const studentId = useRequireStudentId();
  const { data: exams, isLoading } = useGetExams(
    { studentId: studentId ?? "", status: "published" },
    {
      query: {
        enabled: !!studentId,
        queryKey: getGetExamsQueryKey({
          studentId: studentId ?? "",
          status: "published",
        }),
      },
    },
  );

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">امتحاناتي</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">الامتحانات القادمة والنتائج السابقة</p>
        </div>

        <div className="space-y-8">
          {/* Upcoming */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" /> المهام قيد الانتظار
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
                        <Badge variant="outline" className="text-[10px]">{EXAM_TYPE_LABELS[exam.type] ?? exam.type}</Badge>
                        <span className="text-xs text-slate-500 font-medium">{exam.duration} دقيقة</span>
                      </div>
                      <CardTitle className="text-lg">{exam.title}</CardTitle>
                      <p className="text-sm text-slate-500">{exam.subject}</p>
                    </CardHeader>
                    <CardFooter className="pt-2">
                      <Button className="w-full gap-2">
                        ابدأ الامتحان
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
              <CheckCircle2 className="h-5 w-5 text-emerald-500" /> منتهية
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="opacity-80">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="secondary" className="text-[10px]">اختيار من متعدد</Badge>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400">الدرجة: 95%</Badge>
                  </div>
                  <CardTitle className="text-lg">منتصف الترم - فيزياء</CardTitle>
                  <p className="text-sm text-slate-500">الرياضيات • تم التسليم من يومين</p>
                </CardHeader>
                <CardFooter className="pt-2">
                  <Button variant="outline" className="w-full gap-2">
                    مراجعة الإجابات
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
