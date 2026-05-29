import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetEnrollments,
  useGetGroups,
  useCreateEnrollment,
  useDeleteEnrollment,
  getGetEnrollmentsQueryKey,
  getGetGroupsQueryKey,
  type Group,
  type Enrollment,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  BookOpen,
  User,
  Users,
  Calendar,
  PlusCircle,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useRequireStudentId } from "@/lib/studentSession";

function formatEGP(amount: number | null | undefined): string {
  return `${Math.round(amount ?? 0).toLocaleString("en-US")} ج.م`;
}

export default function StudentGroups() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const autoHandledRef = useRef(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const studentId = useRequireStudentId();
  const enabled = !!studentId;

  const enrollments = useGetEnrollments(
    { studentId: studentId ?? "" },
    {
      query: {
        enabled,
        queryKey: getGetEnrollmentsQueryKey({ studentId: studentId ?? "" }),
      },
    },
  );
  const available = useGetGroups(
    { availableForStudentId: studentId ?? "" },
    {
      query: {
        enabled,
        queryKey: getGetGroupsQueryKey({
          availableForStudentId: studentId ?? "",
        }),
      },
    },
  );
  const createEnrollment = useCreateEnrollment();
  const deleteEnrollment = useDeleteEnrollment();

  function invalidate() {
    if (!studentId) return;
    queryClient.invalidateQueries({
      queryKey: getGetEnrollmentsQueryKey({ studentId }),
    });
    queryClient.invalidateQueries({
      queryKey: getGetGroupsQueryKey({ availableForStudentId: studentId }),
    });
    queryClient.invalidateQueries();
  }

  async function subscribe(group: Group) {
    if (!studentId) return;
    setBusyId(group.id);
    try {
      await createEnrollment.mutateAsync({
        data: { studentId, groupId: group.id },
      });
      invalidate();
      toast({
        title: "تم الاشتراك بنجاح",
        description: `اشتركت في ${group.nameAr} بمبلغ ${formatEGP(group.price)}`,
      });
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    if (autoHandledRef.current) return;
    if (available.isLoading || enrollments.isLoading) return;

    const groupId = new URLSearchParams(search).get("subscribe");
    if (!groupId) return;

    autoHandledRef.current = true;
    setLocation("/student/groups", { replace: true });

    const group = available.data?.find((g) => g.id === groupId);
    if (group) {
      void subscribe(group);
      return;
    }

    const alreadyEnrolled = enrollments.data?.some(
      (e) => e.groupId === groupId,
    );
    if (alreadyEnrolled) {
      toast({
        title: "أنت مشترك بالفعل",
        description: "أنت مشترك في هذا الكورس من قبل.",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, available.isLoading, available.data, enrollments.isLoading]);

  async function unsubscribe(enrollment: Enrollment) {
    setBusyId(enrollment.id);
    try {
      await deleteEnrollment.mutateAsync({ id: enrollment.id });
      invalidate();
      toast({
        title: "تم إلغاء الاشتراك",
        description: `ألغيت اشتراكك في ${enrollment.groupName}`,
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">مجموعاتي</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            اشترك مع أكتر من مدرّس وتابع كل مجموعاتك من مكان واحد
          </p>
        </div>

        <Tabs defaultValue="mine" className="w-full">
          <TabsList>
            <TabsTrigger value="mine">
              مجموعاتي ({enrollments.data?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="discover">
              اكتشف ({available.data?.length ?? 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="mine" className="mt-6">
            {enrollments.isLoading ? (
              <SkeletonGrid />
            ) : (enrollments.data?.length ?? 0) === 0 ? (
              <EmptyMsg
                title="لسه مش مشترك في أي مجموعة"
                subtitle="روح لتبويب اكتشف واشترك مع مدرسينك"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {enrollments.data?.map((e) => (
                  <Card
                    key={e.id}
                    className="border-slate-200 dark:border-slate-800"
                  >
                    <CardContent className="p-6 space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-bold text-lg leading-tight">
                            {e.groupName}
                          </h3>
                          <p className="text-sm text-slate-500 flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            {e.teacherName}
                          </p>
                          {e.subject ? (
                            <Badge variant="secondary">{e.subject}</Badge>
                          ) : null}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full gap-2"
                        disabled={busyId === e.id}
                        onClick={() => unsubscribe(e)}
                      >
                        <XCircle className="h-4 w-4" />
                        إلغاء الاشتراك
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="discover" className="mt-6">
            {available.isLoading ? (
              <SkeletonGrid />
            ) : (available.data?.length ?? 0) === 0 ? (
              <EmptyMsg
                title="اشتركت في كل المجموعات المتاحة"
                subtitle="مفيش مجموعات جديدة دلوقتي"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {available.data?.map((g) => (
                  <Card
                    key={g.id}
                    className="border-slate-200 dark:border-slate-800 flex flex-col"
                  >
                    <CardContent className="p-6 space-y-4 flex-1 flex flex-col">
                      <div className="flex items-start gap-3">
                        <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
                          <BookOpen className="h-6 w-6 text-secondary-foreground" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-bold text-lg leading-tight">
                            {g.nameAr}
                          </h3>
                          <p className="text-sm text-slate-500 flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            {g.teacherName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary">{g.subject}</Badge>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {g.studentsCount} طالب
                        </span>
                      </div>
                      {g.description ? (
                        <p className="text-sm text-slate-500 line-clamp-2">
                          {g.description}
                        </p>
                      ) : null}
                      {g.schedule ? (
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {g.schedule}
                        </p>
                      ) : null}
                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <span className="font-bold text-lg text-primary">
                          {formatEGP(g.price)}
                        </span>
                      </div>
                      <Button
                        className="w-full gap-2"
                        disabled={busyId === g.id}
                        onClick={() => subscribe(g)}
                      >
                        <PlusCircle className="h-4 w-4" />
                        اشترك دلوقتي
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <Card
          key={i}
          className="h-56 animate-pulse bg-slate-100 dark:bg-slate-800"
        />
      ))}
    </div>
  );
}

function EmptyMsg({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center py-16 text-slate-500">
      <Users className="h-12 w-12 mx-auto mb-4 opacity-40" />
      <p className="font-semibold text-lg text-slate-700 dark:text-slate-300">
        {title}
      </p>
      <p className="text-sm mt-1">{subtitle}</p>
    </div>
  );
}
