import { Feather } from "@expo/vector-icons";
import {
  useGetParentChildren,
  useGetParentChildPayments,
  useGetParentChildEnrollments,
  getGetParentChildrenQueryKey,
  getGetParentChildPaymentsQueryKey,
  getGetParentChildEnrollmentsQueryKey,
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
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";

export default function ParentPayments() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const parentId = session?.userId ?? "";
  const selectedChildId = session?.selectedChildId ?? "";
  const enabled = !!parentId && !!selectedChildId;

  const { data: children = [] } = useGetParentChildren(parentId, {
    query: { enabled: !!parentId, queryKey: getGetParentChildrenQueryKey(parentId) },
  });
  const payments = useGetParentChildPayments(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildPaymentsQueryKey(parentId, selectedChildId) },
  });
  const enrollments = useGetParentChildEnrollments(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildEnrollmentsQueryKey(parentId, selectedChildId) },
  });

  const isLoading = payments.isLoading;
  const isError = payments.isError;

  const paid = (payments.data ?? []).filter((p) => p.status === "paid");
  const pending = (payments.data ?? []).filter((p) => p.status === "pending");
  const totalPaid = paid.reduce((s, p) => s + p.amount, 0);
  const totalPending = pending.reduce((s, p) => s + p.amount, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="المدفوعات" subtitle="سجل دفعات الكورسات" onBack={() => router.back()} />
      {isLoading ? <LoadingState /> : isError ? <ErrorState onRetry={payments.refetch} /> : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ChildSwitcher />

          <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 8 }}>
            <StatCard icon="check-circle" label="إجمالي المدفوع" value={`${totalPaid.toLocaleString("ar-EG")} ج.م`} tint="#10B981" />
            <StatCard icon="clock" label="معلق" value={`${totalPending.toLocaleString("ar-EG")} ج.م`} tint={totalPending > 0 ? "#F59E0B" : colors.mutedForeground} />
          </View>

          {(enrollments.data ?? []).length > 0 && (
            <>
              <View style={{ marginTop: 16 }}>
                <SectionHeader title="الكورسات المشترك فيها" />
              </View>
              {(enrollments.data ?? []).map((e) => (
                <Card key={e.id} style={{ marginBottom: 10, flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                  <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: "#8B5CF61F", alignItems: "center", justifyContent: "center" }}>
                    <Feather name="book-open" size={17} color="#8B5CF6" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt weight="semibold" size={13} numberOfLines={1}>{e.groupName}</Txt>
                    <Txt size={11} color={colors.mutedForeground}>{e.teacherName} • {e.subject}</Txt>
                  </View>
                  <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: "#10B9811F" }}>
                    <Txt size={11} weight="semibold" color="#10B981">نشط</Txt>
                  </View>
                </Card>
              ))}
            </>
          )}

          <View style={{ marginTop: 8 }}>
            <SectionHeader title="سجل المدفوعات" />
          </View>
          {(payments.data ?? []).length === 0 ? (
            <EmptyState icon="credit-card" title="مفيش مدفوعات لسه" />
          ) : (
            <View style={{ gap: 10 }}>
              {[...(payments.data ?? [])].sort((a, b) => (a.paidAt ?? "").localeCompare(b.paidAt ?? "") * -1).map((p) => (
                <Card key={p.id} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                  <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: p.status === "paid" ? "#10B9811F" : "#F59E0B1F", alignItems: "center", justifyContent: "center" }}>
                    <Feather name={p.status === "paid" ? "check-circle" : "clock"} size={17} color={p.status === "paid" ? "#10B981" : "#F59E0B"} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt weight="semibold" size={13} numberOfLines={1}>{p.groupName}</Txt>
                    <Txt size={11} color={colors.mutedForeground}>{p.month}</Txt>
                    {p.paidAt && <Txt size={10} color={colors.mutedForeground}>{new Date(p.paidAt).toLocaleDateString("ar-EG")}</Txt>}
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <Txt weight="bold" size={14}>{p.amount.toLocaleString("ar-EG")} ج.م</Txt>
                    <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: p.status === "paid" ? "#10B9811F" : "#F59E0B1F" }}>
                      <Txt size={10} weight="semibold" color={p.status === "paid" ? "#10B981" : "#F59E0B"}>
                        {p.status === "paid" ? "مدفوع" : "معلق"}
                      </Txt>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 110 : 96, gap: 8 },
});
