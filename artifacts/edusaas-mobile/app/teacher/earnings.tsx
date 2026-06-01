import { Feather } from "@expo/vector-icons";
import {
  useGetTeacherById,
  useGetTeacherEarnings,
  useGetCenterEarnings,
  getGetCenterEarningsQueryKey,
  type PayoutEntry,
} from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";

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

type Tab = "teacher" | "center";

export default function TeacherEarnings() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const teacherId = session?.userId ?? "";

  const teacher = useGetTeacherById(teacherId);
  const centerId = teacher.data?.centerId || "";

  const earnings = useGetTeacherEarnings(teacherId);
  const centerEarnings = useGetCenterEarnings(centerId, {
    query: { enabled: !!centerId, queryKey: getGetCenterEarningsQueryKey(centerId) },
  });

  const [tab, setTab] = useState<Tab>("teacher");
  const e = earnings.data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="محفظة المستحقات"
        subtitle="مستحقاتك من اشتراكات الطلاب"
        onBack={() => router.back()}
      />

      {earnings.isLoading ? (
        <LoadingState />
      ) : earnings.isError ? (
        <ErrorState onRetry={() => earnings.refetch()} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: "row-reverse", gap: 12 }}>
            <StatCard
              icon="credit-card"
              label="الرصيد المستحق"
              value={formatEGP(e?.pendingBalance)}
              tint="#F59E0B"
            />
            <StatCard
              icon="check-circle"
              label="تم تحويله"
              value={formatEGP(e?.settledTotal)}
              tint="#10B981"
            />
          </View>
          <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 12 }}>
            <StatCard
              icon="trending-up"
              label="صافي الأرباح"
              value={formatEGP(e?.netTotal)}
              tint={colors.primary}
            />
            <StatCard
              icon="percent"
              label={`عمولة المنصة ${Math.round((e?.commissionRate ?? 0) * 100)}%`}
              value={formatEGP(e?.commissionTotal)}
              tint={colors.mutedForeground}
            />
          </View>

          {centerId ? (
            <View style={styles.tabRow}>
              {(
                [
                  { key: "teacher", label: "مستحقاتي" },
                  { key: "center", label: "محفظة المركز" },
                ] as { key: Tab; label: string }[]
              ).map((t) => {
                const active = tab === t.key;
                return (
                  <Pressable
                    key={t.key}
                    onPress={() => setTab(t.key)}
                    style={[
                      styles.tab,
                      {
                        backgroundColor: active ? colors.primary : colors.card,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: colors.radius,
                      },
                    ]}
                  >
                    <Txt
                      size={14}
                      weight="semibold"
                      color={active ? "#fff" : colors.mutedForeground}
                    >
                      {t.label}
                    </Txt>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {tab === "center" && centerId ? (
            <>
              <Card style={{ flexDirection: "row-reverse", marginTop: 16, gap: 0 }}>
                <CenterStat
                  label="رصيد المركز"
                  value={formatEGP(centerEarnings.data?.pendingBalance)}
                />
                <CenterStat
                  label="صافي المركز"
                  value={formatEGP(centerEarnings.data?.netTotal)}
                />
                <CenterStat
                  label="المدرسين"
                  value={`${centerEarnings.data?.teachersCount ?? 0}`}
                  last
                />
              </Card>
              <View style={{ marginTop: 16 }}>
                <SectionHeader title="حركة مستحقات المركز" />
              </View>
              <TransactionsList
                loading={centerEarnings.isLoading}
                transactions={centerEarnings.data?.transactions ?? []}
                showTeacher
              />
            </>
          ) : (
            <>
              <View style={{ marginTop: 16 }}>
                <SectionHeader title="حركة المستحقات" />
              </View>
              <TransactionsList
                loading={earnings.isLoading}
                transactions={e?.transactions ?? []}
              />
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function CenterStat({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        gap: 4,
        borderLeftWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderLeftColor: colors.border,
      }}
    >
      <Txt weight="bold" size={16}>
        {value}
      </Txt>
      <Txt size={11} color={colors.mutedForeground}>
        {label}
      </Txt>
    </View>
  );
}

function TransactionsList({
  loading,
  transactions,
  showTeacher,
}: {
  loading: boolean;
  transactions: PayoutEntry[];
  showTeacher?: boolean;
}) {
  const colors = useColors();
  if (loading) return <LoadingState />;
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon="credit-card"
        title="لسه مفيش مستحقات"
        subtitle="هتظهر هنا أول ما الطلاب يشتركوا"
      />
    );
  }
  return (
    <View style={{ gap: 10 }}>
      {transactions.map((t) => {
        const settled = t.status === "settled";
        return (
          <Card key={t.id} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                backgroundColor: (settled ? "#10B981" : "#F59E0B") + "1F",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather
                name={settled ? "check-circle" : "clock"}
                size={18}
                color={settled ? "#10B981" : "#F59E0B"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Txt weight="semibold" size={13} numberOfLines={1}>
                {t.groupName}
              </Txt>
              <Txt size={11} color={colors.mutedForeground} numberOfLines={1}>
                {t.studentName}
                {showTeacher ? ` • ${t.teacherName}` : ""} • {formatDate(t.createdAt)}
              </Txt>
            </View>
            <View style={{ alignItems: "flex-start", gap: 5 }}>
              <Txt weight="bold" size={14}>
                {formatEGP(t.netAmount)}
              </Txt>
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 999,
                  backgroundColor: (settled ? "#10B981" : "#F59E0B") + "1F",
                }}
              >
                <Txt size={10} weight="semibold" color={settled ? "#10B981" : "#F59E0B"}>
                  {settled ? "تم التحويل" : "مستحق"}
                </Txt>
              </View>
            </View>
          </Card>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: Platform.OS === "web" ? 110 : 96,
  },
  tabRow: {
    flexDirection: "row-reverse",
    gap: 8,
    marginTop: 16,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
