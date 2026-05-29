import { Feather } from "@expo/vector-icons";
import { useGetStudentProgress } from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  ProgressBar,
  SectionHeader,
  StatCard,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatDate } from "@/lib/format";

export default function StudentProgressScreen() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const id = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetStudentProgress(id, {
  });

  const lessonPct =
    data && data.totalLessons ? (data.completedLessons / data.totalLessons) * 100 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="تقدّمي" subtitle="ملخّص أدائك ونشاطك" onBack={() => router.back()} />
      {isLoading ? (
        <LoadingState />
      ) : isError || !data ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: "row-reverse", gap: 12 }}>
            <StatCard icon="target" label="متوسط الدرجات" value={`${Math.round(data.avgScore)}%`} tint={colors.primary} />
            <StatCard icon="zap" label="أيام متتالية" value={`${data.streak}`} tint={colors.warning} />
          </View>
          <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 12 }}>
            <StatCard icon="check-circle" label="اختبارات مكتملة" value={`${data.examsCompleted}`} tint={colors.secondary} />
            <StatCard icon="calendar" label="نسبة الحضور" value={`${Math.round(data.attendanceRate)}%`} tint={colors.primary} />
          </View>

          <Card style={{ marginTop: 16, gap: 12 }}>
            <View style={{ flexDirection: "row-reverse", justifyContent: "space-between" }}>
              <Txt weight="bold" size={15}>
                إتمام الدروس
              </Txt>
              <Txt weight="bold" size={15} color={colors.primary}>
                {Math.round(lessonPct)}%
              </Txt>
            </View>
            <ProgressBar value={lessonPct} height={10} />
            <Txt size={12} color={colors.mutedForeground}>
              أكملت {data.completedLessons} من إجمالي {data.totalLessons} درس
            </Txt>
          </Card>

          {data.badges.length > 0 ? (
            <>
              <View style={{ marginTop: 20 }}>
                <SectionHeader title="إنجازاتك" />
              </View>
              <View style={styles.badgeWrap}>
                {data.badges.map((b, i) => (
                  <View key={i} style={[styles.badge, { backgroundColor: colors.accent, borderRadius: colors.radius }]}>
                    <Feather name="award" size={16} color={colors.primary} />
                    <Txt size={13} weight="semibold">
                      {b}
                    </Txt>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          <View style={{ marginTop: 20 }}>
            <SectionHeader title="سجل النشاط" />
          </View>
          {data.recentActivity.length > 0 ? (
            <View style={{ gap: 10 }}>
              {data.recentActivity.map((a, i) => (
                <Card key={i} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      backgroundColor: colors.muted,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather name={a.type === "exam" ? "edit-3" : "play-circle"} size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt weight="semibold" size={14} numberOfLines={1}>
                      {a.title}
                    </Txt>
                    <Txt size={12} color={colors.mutedForeground}>
                      {formatDate(a.date)}
                    </Txt>
                  </View>
                  {a.score > 0 ? (
                    <Txt weight="bold" size={15} color={colors.secondary}>
                      {Math.round(a.score)}%
                    </Txt>
                  ) : null}
                </Card>
              ))}
            </View>
          ) : (
            <EmptyState icon="activity" title="مفيش نشاط بعد" />
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 40 : 32 },
  badgeWrap: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 },
  badge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
