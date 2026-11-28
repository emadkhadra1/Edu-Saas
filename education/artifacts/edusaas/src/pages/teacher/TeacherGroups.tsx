import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetGroups,
  useCreateGroup,
  getGetGroupsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { BookOpen, Users, Calendar, PlusCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TEACHER_ID = "t1";

function formatEGP(amount: number | null | undefined): string {
  return `${Math.round(amount ?? 0).toLocaleString("en-US")} ج.م`;
}

export default function TeacherGroups() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    subject: "",
    grade: "",
    price: "",
    schedule: "",
    description: "",
  });

  const { data: groups, isLoading } = useGetGroups({ teacherId: TEACHER_ID });
  const createGroup = useCreateGroup();

  const handleSubmit = () => {
    if (!form.name || !form.subject || !form.grade) {
      toast({
        title: "حقول ناقصة",
        description: "اسم المجموعة والمادة والمرحلة مطلوبين.",
        variant: "destructive",
      });
      return;
    }
    createGroup.mutate(
      {
        data: {
          name: form.name,
          nameAr: form.name,
          teacherId: TEACHER_ID,
          subject: form.subject,
          grade: form.grade,
          price: Number(form.price) || 0,
          schedule: form.schedule,
          description: form.description,
        },
      },
      {
        onSuccess: () => {
          toast({
            title: "تم إنشاء المجموعة",
            description: `${form.name} اتضافت لمجموعاتك.`,
          });
          setOpen(false);
          setForm({
            name: "",
            subject: "",
            grade: "",
            price: "",
            schedule: "",
            description: "",
          });
          queryClient.invalidateQueries({
            queryKey: getGetGroupsQueryKey({ teacherId: TEACHER_ID }),
          });
        },
        onError: () =>
          toast({
            title: "خطأ",
            description: "تعذّر إنشاء المجموعة.",
            variant: "destructive",
          }),
      },
    );
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">المجموعات</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              أنشئ مجموعاتك وكورساتك وتابع عدد الطلاب في كل واحدة
            </p>
          </div>
          <Button className="gap-2" onClick={() => setOpen(true)}>
            <PlusCircle className="h-4 w-4" /> مجموعة جديدة
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card
                key={i}
                className="h-56 animate-pulse bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : (groups?.length ?? 0) === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-40" />
            <p className="font-semibold text-lg text-slate-700 dark:text-slate-300">
              لسه مفيش مجموعات
            </p>
            <p className="text-sm mt-1">ابدأ بإنشاء أول مجموعة ليك</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {groups?.map((g) => (
              <Card
                key={g.id}
                className="border-slate-200 dark:border-slate-800"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-lg leading-tight">
                        {g.nameAr}
                      </h3>
                      <Badge variant="secondary">{g.subject}</Badge>
                    </div>
                  </div>
                  {g.description ? (
                    <p className="text-sm text-slate-500 line-clamp-2">
                      {g.description}
                    </p>
                  ) : null}
                  <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-1 text-slate-500">
                      <Users className="h-4 w-4" />
                      {g.studentsCount} طالب
                    </span>
                    <span className="font-bold text-primary">
                      {formatEGP(g.price)}
                    </span>
                  </div>
                  {g.schedule ? (
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {g.schedule}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>مجموعة جديدة</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>اسم المجموعة *</Label>
              <Input
                placeholder="مثال: دفعة الثانوية العامة 2026"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-1.5">
              <Label>المادة *</Label>
              <Input
                placeholder="مثال: الرياضيات"
                value={form.subject}
                onChange={(e) =>
                  setForm((f) => ({ ...f, subject: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-1.5">
              <Label>المرحلة *</Label>
              <Input
                placeholder="مثال: الصف الثالث الثانوي"
                value={form.grade}
                onChange={(e) =>
                  setForm((f) => ({ ...f, grade: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-1.5">
              <Label>السعر (ج.م)</Label>
              <Input
                type="number"
                placeholder="مثال: 500"
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-1.5">
              <Label>المواعيد</Label>
              <Input
                placeholder="مثال: السبت والثلاثاء 5 مساءً"
                value={form.schedule}
                onChange={(e) =>
                  setForm((f) => ({ ...f, schedule: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-1.5">
              <Label>وصف مختصر</Label>
              <Input
                placeholder="نبذة عن المجموعة"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleSubmit} disabled={createGroup.isPending}>
              {createGroup.isPending ? "جاري الإنشاء..." : "إنشاء المجموعة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
