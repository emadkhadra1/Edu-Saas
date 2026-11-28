import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetGroupById,
  getGetGroupByIdQueryKey,
  useCheckoutPayment,
  type CheckoutInputMethod,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CreditCard,
  Smartphone,
  Store,
  Wallet,
  ShieldCheck,
  Loader2,
  ArrowRight,
  CheckCircle2,
  User,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useRequireStudentId } from "@/lib/studentSession";

function formatEGP(amount: number | null | undefined): string {
  return `${Math.round(amount ?? 0).toLocaleString("en-US")} ج.م`;
}

type MethodOption = {
  id: CheckoutInputMethod;
  label: string;
  hint: string;
  icon: typeof CreditCard;
};

const METHODS: MethodOption[] = [
  { id: "card", label: "بطاقة بنكية", hint: "فيزا / ماستركارد", icon: CreditCard },
  {
    id: "vodafone_cash",
    label: "فودافون كاش",
    hint: "محفظة موبايل",
    icon: Smartphone,
  },
  { id: "fawry", label: "فوري", hint: "ادفع من أقرب منفذ", icon: Store },
  { id: "meeza", label: "ميزة", hint: "بطاقة ميزة الوطنية", icon: Wallet },
];

export default function Checkout() {
  const studentId = useRequireStudentId();
  const search = useSearch();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const groupId = useMemo(
    () => new URLSearchParams(search).get("group") ?? "",
    [search],
  );

  const group = useGetGroupById(groupId, {
    query: { enabled: !!groupId, queryKey: getGetGroupByIdQueryKey(groupId) },
  });

  const [method, setMethod] = useState<CheckoutInputMethod>("card");
  const checkout = useCheckoutPayment();

  async function pay() {
    if (!studentId || !groupId) return;
    try {
      const receipt = await checkout.mutateAsync({
        data: { studentId, groupId, method },
      });
      toast({
        title: "تم الدفع بنجاح",
        description: `اشتركت في ${receipt.groupName}`,
      });
      setLocation(`/student/receipt/${receipt.id}`);
    } catch {
      toast({
        title: "حصلت مشكلة في الدفع",
        description: "حاول تاني بعد شوية.",
        variant: "destructive",
      });
    }
  }

  const price = group.data?.price ?? 0;

  return (
    <DashboardLayout role="student">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إتمام الاشتراك</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            اختار طريقة الدفع المناسبة ليك وأكمل اشتراكك في الكورس
          </p>
        </div>

        {group.isLoading ? (
          <Card className="h-64 animate-pulse bg-slate-100 dark:bg-slate-800" />
        ) : !group.data ? (
          <Card>
            <CardContent className="py-16 text-center text-slate-500">
              <p className="font-semibold text-lg">الكورس مش موجود</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setLocation("/student/groups")}
              >
                ارجع لمجموعاتي
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            {/* Payment method selection */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">طريقة الدفع</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {METHODS.map((m) => {
                    const active = method === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        className={`flex items-center gap-3 rounded-xl border p-4 text-right transition-colors ${
                          active
                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                            : "border-slate-200 dark:border-slate-800 hover:border-primary/50"
                        }`}
                      >
                        <div
                          className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-primary text-primary-foreground"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          <m.icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{m.label}</p>
                          <p className="text-xs text-slate-500">{m.hint}</p>
                        </div>
                        {active ? (
                          <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </CardContent>
              </Card>

              <div className="flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800/60 p-3 text-sm text-slate-600 dark:text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                دفع آمن — المنصة بتجمع المبلغ وبتحوّله للمدرس أو المركز.
              </div>
            </div>

            {/* Order summary */}
            <Card className="h-fit lg:sticky lg:top-6">
              <CardHeader>
                <CardTitle className="text-lg">ملخص الطلب</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-bold leading-tight">
                    {group.data.nameAr}
                  </h3>
                  <p className="text-sm text-slate-500 flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    {group.data.teacherName}
                  </p>
                  <Badge variant="secondary">{group.data.subject}</Badge>
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>سعر الكورس</span>
                    <span>{formatEGP(price)}</span>
                  </div>
                  <div className="flex items-center justify-between font-bold text-base">
                    <span>الإجمالي</span>
                    <span className="text-primary">{formatEGP(price)}</span>
                  </div>
                  <p className="text-xs text-slate-400">شهريًا</p>
                </div>

                <Button
                  className="w-full gap-2"
                  size="lg"
                  disabled={checkout.isPending}
                  onClick={pay}
                >
                  {checkout.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      جاري الدفع...
                    </>
                  ) : (
                    <>
                      ادفع {formatEGP(price)}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => setLocation("/student/groups")}
                >
                  إلغاء
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
