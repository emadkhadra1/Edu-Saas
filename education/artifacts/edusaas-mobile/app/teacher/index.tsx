import { Feather } from "@expo/vector-icons";
import {
  useGetNotifications,
  useGetTeacherById,
  useGetTeacherStats,
} from "@workspace/api-client-react";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";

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

const ACTIONS: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  route: string;
  tint: string;
}[] = [
  { icon: "credit-card", label: "محفظة المستحقات", route: "/teacher/earnings", tint: "#10B981" },
  { icon: "cpu", label: "توليد اختبار بالذكاء", route: "/teacher/ai", tint: "#4F46E5" },
  { icon: "bar-chart-2", label: "التحليلات", route: "/teacher/analytics", tint: "#29A3A3" },
  { icon: "video", label: "البث المباشر", route: "/teacher/live", tint: "#EF4444" },
  { icon: "clipboard", label: "الواجبات", route: "/teacher/assignments", tint: "#F59E0B" },
];

export default function TeacherHome() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const id = session?.userId ?? "";

  const teacher = useGetTeacherById(id);
  const stats = useGetTeacherStats(id);
  const notifs = useGetNotifications(
    { userId: id, unreadOnly: true },
  );

  const unread = notifs.data?.length ?? 0;
  const isLoading = teacher.isLoading || stats.isLoading;
  const isError = teacher.isError || stats.isError;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title={`أهلاً، ${session?.name ?? ""}`}
        subtitle={teacher.data?.subjectAr ?? teacher.data?.subject}
        actions={[
          { icon: "bell", onPress: () => router.push("/teacher/notifications"), badge: unread },
        ]}
      />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState
          onRetry={() => {
            teacher.refetch();
            stats.refetch();
          }}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LinearGradient
            colors={[colors.secondary, "#1F7A7A"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.earnHero}
          >
            <Txt size={13} color="rgba(255,255,255,0.85)">
              أرباح الشهر
            </Txt>
            <Txt weight="bold" size={32} color="#fff" style={{ marginVertical: 4 }}>
              {formatEGP(stats.data?.monthlyRevenue ?? 0)}
            </Txt>
            <View style={styles.earnFooter}>
              <View style={styles.earnPill}>
                <Feather name="star" size={14} color="#FBBF24" />
                <Txt size={13} color="#fff" weight="semibold">
                  {(teacher.data?.rating ?? 0).toFixed(1)}
                </Txt>
              </View>
              <View style={styles.earnPill}>
                <Feather name="trending-up" size={14} color="#fff" />
                <Txt size={13} color="#fff" weight="semibold">
                  {formatEGP(stats.data?.totalRevenue ?? 0)} إجمالي
                </Txt>
              </View>
            </View>
          </LinearGradient>

          <View style={{ flexDirection: "row-reverse", gap: 12 }}>
            <StatCard icon="users" label="الطلاب" value={`${stats.data?.totalStudents ?? 0}`} tint={colors.primary} />
            <StatCard icon="user-check" label="نشطين" value={`${stats.data?.activeStudents ?? 0}`} tint={colors.secondary} />
          </View>
          <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 12 }}>
            <StatCard icon="play-circle" label="الدروس" value={`${stats.data?.totalLessons ?? 0}`} tint={colors.warning} />
            <StatCard icon="edit-3" label="الاختبارات" value={`${stats.data?.totalExams ?? 0}`} tint={colors.primary} />
          </View>

          <View style={{ marginTop: 16 }}>
            <SectionHeader title="إجراءات سريعة" />
          </View>
          <View style={styles.actionGrid}>
            {ACTIONS.map((a) => (
              <Pressable
                key={a.route}
                onPress={() => router.push(a.route as never)}
                style={({ pressed }) => [
                  styles.actionItem,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: a.tint + "1F",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Feather name={a.icon} size={22} color={a.tint} />
                </View>
                <Txt size={13} weight="semibold" style={{ flex: 1 }}>
                  {a.label}
                </Txt>
                <Feather name="chevron-left" size={20} color={colors.mutedForeground} />
              </Pressable>
            ))}
          </View>

          <Card style={{ marginTop: 16, gap: 14 }}>
            <Txt weight="bold" size={15}>
              مؤشرات الأداء
            </Txt>
            <Metric label="نسبة الحضور" value={`${Math.round(stats.data?.attendanceRate ?? 0)}%`} />
            <Metric label="نسبة الإتمام" value={`${Math.round(stats.data?.completionRate ?? 0)}%`} />
            <Metric label="عدد التقييمات" value={`${stats.data?.reviewsCount ?? 0}`} last />
          </Card>
        </ScrollView>
      )}
    </View>
  );
}

function Metric({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: "row-reverse",
        justifyContent: "space-between",
        alignItems: "center",
        paddingBottom: last ? 0 : 12,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
      }}
    >
      <Txt size={14} color={colors.mutedForeground}>
        {label}
      </Txt>
      <Txt size={15} weight="bold" color={colors.primary}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 110 : 96 },
  earnHero: { borderRadius: 20, padding: 20, marginBottom: 14 },
  earnFooter: { flexDirection: "row-reverse", gap: 10, marginTop: 10 },
  earnPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  actionGrid: { gap: 10 },
  actionItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
});
