import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetPaymentById,
  getGetPaymentByIdQueryKey,
  type PaymentReceiptMethod,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, BookOpen, Receipt as ReceiptIcon } from "lucide-react";
import { useParams, useLocation } from "wouter";

function formatEGP(amount: number | null | undefined): string {
  return `${Math.round(amount ?? 0).toLocaleString("en-US")} ج.م`;
}

const METHOD_LABELS: Record<PaymentReceiptMethod, string> = {
  card: "بطاقة بنكية",
  vodafone_cash: "فودافون كاش",
  fawry: "فوري",
  meeza: "ميزة",
};

export default function Receipt() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const id = params.id ?? "";
  const { data, isLoading } = useGetPaymentById(id, {
    query: { enabled: !!id, queryKey: getGetPaymentByIdQueryKey(id) },
  });

  return (
    <DashboardLayout role="student">
      <div className="mx-auto max-w-lg space-y-6">
        {isLoading ? (
          <Card className="h-96 animate-pulse bg-slate-100 dark:bg-slate-800" />
        ) : !data ? (
          <Card>
            <CardContent className="py-16 text-center text-slate-500">
              <p className="font-semibold text-lg">الإيصال مش موجود</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setLocation("/student/payments")}
              >
                مدفوعاتي
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="text-center space-y-3">
              <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                <CheckCircle2 className="h-9 w-9 text-emerald-600" />
              </div>
              <h1 className="text-2xl font-bold">تم الدفع بنجاح</h1>
              <p className="text-slate-500 dark:text-slate-400">
                اشتركت في {data.groupName} — مبسوطين إنك معانا!
              </p>
            </div>

            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold leading-tight">{data.groupName}</h3>
                    <Badge variant="secondary" className="mt-1">
                      {data.month}
                    </Badge>
                  </div>
                </div>

                <Row label="المبلغ المدفوع" value={formatEGP(data.amount)} bold />
                <Row label="طريقة الدفع" value={METHOD_LABELS[data.method]} />
                {data.reference ? (
                  <Row label="رقم العملية" value={data.reference} mono />
                ) : null}
                <Row
                  label="التاريخ"
                  value={data.paidAt ?? "—"}
                  mono
                />
                <Row label="الحالة" value="مدفوع" badge />
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                className="flex-1"
                onClick={() => setLocation("/student/groups")}
              >
                روح لمجموعاتي
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => setLocation("/student/payments")}
              >
                <ReceiptIcon className="h-4 w-4" />
                مدفوعاتي
              </Button>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function Row({
  label,
  value,
  bold,
  mono,
  badge,
}: {
  label: string;
  value: string;
  bold?: boolean;
  mono?: boolean;
  badge?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      {badge ? (
        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300">
          {value}
        </Badge>
      ) : (
        <span
          className={`${bold ? "font-bold text-base" : "font-medium"} ${
            mono ? "tabular-nums" : ""
          }`}
        >
          {value}
        </span>
      )}
    </div>
  );
}
