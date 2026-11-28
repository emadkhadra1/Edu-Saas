import { Feather } from "@expo/vector-icons";
import {
  useGetStudentPayments,
  getGetStudentPaymentsQueryKey,
  type StudentPaymentMethod,
} from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeader,
  StatCard,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatEGP, formatDate } from "@/lib/format";

const METHOD_LABELS: Record<StudentPaymentMethod, string> = {
  card: "بطاقة بنكية",
  vodafone_cash: "فودافون كاش",
  fawry: "فوري",
  meeza: "ميزة",
};

export default function StudentPayments() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const studentId = session?.userId ?? "";

  const { data, isLoading, isError, refetch } = useGetStudentPayments(studentId, {
    query: { enabled: !!studentId, queryKey: getGetStudentPaymentsQueryKey(studentId) },
  });

  const payments = data ?? [];
  const sorted = [...payments].sort(
    (a, b) => (b.paidAt ?? "").localeCompare(a.paidAt ?? ""),
  );
  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);
  const pendingCount = payments.filter((p) => p.status !== "paid").length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="مدفوعاتي"
        subtitle="سجل اشتراكاتك ومدفوعاتك"
        onBack={() => router.back()}
      />

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: "row-reverse", gap: 12 }}>
            <StatCard
              icon="check-circle"
              label="إجمالي المدفوع"
              value={formatEGP(totalPaid)}
              tint="#10B981"
            />
            <StatCard
              icon="clock"
              label="مستحقات معلّقة"
              value={`${pendingCount}`}
              tint={pendingCount > 0 ? "#F59E0B" : colors.mutedForeground}
            />
          </View>

          <View style={{ marginTop: 16 }}>
            <SectionHeader title="سجل المدفوعات" />
          </View>

          {sorted.length === 0 ? (
            <EmptyState
              icon="credit-card"
              title="لسه مفيش مدفوعات"
              subtitle="اشترك في كورس وهتلاقي مدفوعاتك هنا"
            />
          ) : (
            <View style={{ gap: 10 }}>
              {sorted.map((p) => {
                const paid = p.status === "paid";
                return (
                  <Card
                    key={p.id}
                    style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}
                    onPress={
                      paid
                        ? () => router.push(`/student/receipt/${p.id}` as never)
                        : undefined
                    }
                  >
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 11,
                        backgroundColor: (paid ? "#10B981" : "#F59E0B") + "1F",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Feather
                        name={paid ? "check-circle" : "clock"}
                        size={18}
                        color={paid ? "#10B981" : "#F59E0B"}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt weight="semibold" size={14} numberOfLines={1}>
                        {p.groupName}
                      </Txt>
                      <Txt size={11} color={colors.mutedForeground}>
                        {p.month}
                        {p.method ? ` • ${METHOD_LABELS[p.method]}` : ""}
                      </Txt>
                      {p.paidAt ? (
                        <Txt size={10} color={colors.mutedForeground}>
                          {formatDate(p.paidAt)}
                        </Txt>
                      ) : null}
                    </View>
                    <View style={{ alignItems: "flex-start", gap: 5 }}>
                      <Txt weight="bold" size={14}>
                        {formatEGP(p.amount)}
                      </Txt>
                      <View
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          borderRadius: 999,
                          backgroundColor: (paid ? "#10B981" : "#F59E0B") + "1F",
                        }}
                      >
                        <Txt size={10} weight="semibold" color={paid ? "#10B981" : "#F59E0B"}>
                          {paid ? "مدفوع" : "معلّق"}
                        </Txt>
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: Platform.OS === "web" ? 110 : 96,
  },
});
