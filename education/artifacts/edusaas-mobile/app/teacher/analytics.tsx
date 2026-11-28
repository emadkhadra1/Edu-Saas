import { useGetTeacherStats } from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Card,
  ErrorState,
  LoadingState,
  SectionHeader,
  StatCard,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatEGP } from "@/lib/format";

export default function TeacherAnalytics() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const id = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetTeacherStats(id, {
  });

  const months = data?.monthlyData ?? [];
  const maxRevenue = Math.max(1, ...months.map((m) => m.revenue));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="التحليلات" subtitle="نظرة على أداء نشاطك" onBack={() => router.back()} />
      {isLoading ? (
        <LoadingState />
      ) : isError || !data ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: "row-reverse", gap: 12 }}>
            <StatCard icon="dollar-sign" label="أرباح الشهر" value={formatEGP(data.monthlyRevenue)} tint={colors.secondary} />
            <StatCard icon="trending-up" label="إجمالي الأرباح" value={formatEGP(data.totalRevenue)} tint={colors.primary} />
          </View>
          <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 12 }}>
            <StatCard icon="percent" label="نسبة الحضور" value={`${Math.round(data.attendanceRate)}%`} tint={colors.warning} />
            <StatCard icon="check-circle" label="نسبة الإتمام" value={`${Math.round(data.completionRate)}%`} tint={colors.secondary} />
          </View>

          <View style={{ marginTop: 18 }}>
            <SectionHeader title="الأرباح الشهرية" />
          </View>
          <Card>
            {months.length > 0 ? (
              <View style={styles.chart}>
                {months.map((m, i) => {
                  const h = Math.max(6, (m.revenue / maxRevenue) * 130);
                  return (
                    <View key={i} style={styles.barCol}>
                      <View style={styles.barTrack}>
                        <View
                          style={{
                            width: "100%",
                            height: h,
                            backgroundColor: colors.primary,
                            borderRadius: 6,
                          }}
                        />
                      </View>
                      <Txt size={10} color={colors.mutedForeground} numberOfLines={1}>
                        {m.month}
                      </Txt>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Txt size={13} color={colors.mutedForeground} align="center">
                لا توجد بيانات كافية
              </Txt>
            )}
          </Card>

          <View style={{ marginTop: 18 }}>
            <SectionHeader title="نمو الطلاب" />
          </View>
          <Card style={{ gap: 12 }}>
            {months.map((m, i) => (
              <View
                key={i}
                style={{
                  flexDirection: "row-reverse",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingBottom: i === months.length - 1 ? 0 : 10,
                  borderBottomWidth: i === months.length - 1 ? 0 : StyleSheet.hairlineWidth,
                  borderBottomColor: colors.border,
                }}
              >
                <Txt size={13} color={colors.mutedForeground}>
                  {m.month}
                </Txt>
                <View style={{ flexDirection: "row-reverse", gap: 16 }}>
                  <Txt size={13} weight="semibold">
                    {m.students} طالب
                  </Txt>
                  <Txt size={13} weight="semibold" color={colors.secondary}>
                    {m.lessons} درس
                  </Txt>
                </View>
              </View>
            ))}
          </Card>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 40 : 32 },
  chart: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 170,
    gap: 6,
  },
  barCol: { flex: 1, alignItems: "center", gap: 8, justifyContent: "flex-end" },
  barTrack: { width: "70%", height: 130, justifyContent: "flex-end" },
});
