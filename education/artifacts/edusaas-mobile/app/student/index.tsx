import { Feather } from "@expo/vector-icons";
import {
  useGetNotifications,
  useGetStudentById,
  useGetStudentProgress,
} from "@workspace/api-client-react";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  ProgressBar,
  SectionHeader,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatDate } from "@/lib/format";

const QUICK: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  route: string;
  tint: string;
}[] = [
  { icon: "users", label: "مجموعاتي", route: "/student/groups", tint: "#7C3AED" },
  { icon: "play-circle", label: "الدروس", route: "/student/lessons", tint: "#4F46E5" },
  { icon: "edit-3", label: "الاختبارات", route: "/student/exams", tint: "#29A3A3" },
  { icon: "clipboard", label: "الواجبات", route: "/student/assignments", tint: "#F59E0B" },
  { icon: "credit-card", label: "مدفوعاتي", route: "/student/payments", tint: "#10B981" },
  { icon: "video", label: "البث المباشر", route: "/student/live", tint: "#EF4444" },
];

export default function StudentHome() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const id = session?.userId ?? "";

  const student = useGetStudentById(id);
  const progress = useGetStudentProgress(id);
  const notifs = useGetNotifications(
    { userId: id, unreadOnly: true },
  );

  const unread = notifs.data?.length ?? 0;
  const isLoading = student.isLoading || progress.isLoading;
  const isError = student.isError || progress.isError;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title={`أهلاً، ${session?.name ?? ""}`}
        subtitle="يلا نكمّل مذاكرة النهاردة"
        actions={[
          { icon: "bell", onPress: () => router.push("/student/notifications"), badge: unread },
        ]}
      />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState
          onRetry={() => {
            student.refetch();
            progress.refetch();
          }}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient
            colors={[colors.primary, "#3730A3"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.progressHero}
          >
            <View style={styles.heroTop}>
              <View>
                <Txt size={13} color="rgba(255,255,255,0.85)">
                  متوسط درجاتك
                </Txt>
                <Txt weight="bold" size={34} color="#fff">
                  {Math.round(progress.data?.avgScore ?? 0)}%
                </Txt>
              </View>
              <View style={styles.streak}>
                <Feather name="zap" size={16} color="#FBBF24" />
                <Txt weight="bold" size={15} color="#fff">
                  {progress.data?.streak ?? 0} يوم
                </Txt>
              </View>
            </View>
            <View style={{ marginTop: 18, gap: 8 }}>
              <View style={styles.heroProgRow}>
                <Txt size={13} color="rgba(255,255,255,0.9)">
                  {progress.data?.completedLessons ?? 0} من {progress.data?.totalLessons ?? 0} درس
                </Txt>
                <Txt size={13} color="#fff" weight="semibold">
                  الدروس المكتملة
                </Txt>
              </View>
              <ProgressBar
                value={
                  progress.data && progress.data.totalLessons
                    ? (progress.data.completedLessons / progress.data.totalLessons) * 100
                    : 0
                }
                color="#fff"
                height={8}
              />
            </View>
          </LinearGradient>

          <View style={styles.miniRow}>
            <MiniStat
              icon="check-circle"
              value={`${progress.data?.examsCompleted ?? 0}`}
              label="اختبار مكتمل"
              tint={colors.secondary}
            />
            <MiniStat
              icon="calendar"
              value={`${Math.round(progress.data?.attendanceRate ?? 0)}%`}
              label="نسبة الحضور"
              tint={colors.primary}
            />
          </View>

          <SectionHeader title="اختصارات سريعة" />
          <View style={styles.quickGrid}>
            {QUICK.map((q) => (
              <Pressable
                key={q.route}
                onPress={() => router.push(q.route as never)}
                style={({ pressed }) => [
                  styles.quickItem,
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
                    backgroundColor: q.tint + "1F",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Feather name={q.icon} size={22} color={q.tint} />
                </View>
                <Txt size={13} weight="semibold">
                  {q.label}
                </Txt>
              </Pressable>
            ))}
          </View>

          {progress.data?.badges && progress.data.badges.length > 0 ? (
            <>
              <SectionHeader title="إنجازاتك" />
              <View style={styles.badgeWrap}>
                {progress.data.badges.map((b, i) => (
                  <View
                    key={i}
                    style={[styles.achievement, { backgroundColor: colors.accent, borderRadius: colors.radius }]}
                  >
                    <Feather name="award" size={16} color={colors.primary} />
                    <Txt size={13} weight="semibold">
                      {b}
                    </Txt>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          <SectionHeader
            title="آخر نشاط"
            actionLabel="تقدّمي بالكامل"
            onAction={() => router.push("/student/progress")}
          />
          {progress.data?.recentActivity && progress.data.recentActivity.length > 0 ? (
            <View style={{ gap: 10 }}>
              {progress.data.recentActivity.slice(0, 4).map((a, i) => (
                <Card
                  key={i}
                  style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}
                >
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
                    <Feather
                      name={a.type === "exam" ? "edit-3" : "play-circle"}
                      size={18}
                      color={colors.primary}
                    />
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
            <EmptyState icon="activity" title="مفيش نشاط لسه" />
          )}
        </ScrollView>
      )}
    </View>
  );
}

function MiniStat({
  icon,
  value,
  label,
  tint,
}: {
  icon: keyof typeof Feather.glyphMap;
  value: string;
  label: string;
  tint: string;
}) {
  const colors = useColors();
  return (
    <Card style={{ flex: 1, flexDirection: "row-reverse", alignItems: "center", gap: 10 }}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          backgroundColor: tint + "1F",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name={icon} size={19} color={tint} />
      </View>
      <View>
        <Txt weight="bold" size={18}>
          {value}
        </Txt>
        <Txt size={11} color={colors.mutedForeground}>
          {label}
        </Txt>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 110 : 96, gap: 8 },
  progressHero: { borderRadius: 20, padding: 20, marginBottom: 14 },
  heroTop: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-start" },
  streak: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  heroProgRow: { flexDirection: "row-reverse", justifyContent: "space-between" },
  miniRow: { flexDirection: "row-reverse", gap: 12, marginBottom: 8 },
  quickGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 12, marginBottom: 8 },
  quickItem: {
    width: "47%",
    flexGrow: 1,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 10,
    alignItems: "flex-end",
  },
  badgeWrap: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10, marginBottom: 8 },
  achievement: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
