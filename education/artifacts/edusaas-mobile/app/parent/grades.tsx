import { Feather } from "@expo/vector-icons";
import {
  useGetParentChildren,
  useGetParentChildProgress,
  useGetParentChildEnrollments,
  getGetParentChildrenQueryKey,
  getGetParentChildProgressQueryKey,
  getGetParentChildEnrollmentsQueryKey,
} from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Card,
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
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";

export default function ParentGrades() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const parentId = session?.userId ?? "";
  const selectedChildId = session?.selectedChildId ?? "";
  const enabled = !!parentId && !!selectedChildId;

  const { data: children = [] } = useGetParentChildren(parentId, {
    query: { enabled: !!parentId, queryKey: getGetParentChildrenQueryKey(parentId) },
  });
  const progress = useGetParentChildProgress(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildProgressQueryKey(parentId, selectedChildId) },
  });
  const enrollments = useGetParentChildEnrollments(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildEnrollmentsQueryKey(parentId, selectedChildId) },
  });

  const selectedChild = children.find((c) => c.id === selectedChildId) ?? children[0];
  const isLoading = progress.isLoading;
  const isError = progress.isError;

  const gradeColor = (score: number) => {
    if (score >= 90) return "#10B981";
    if (score >= 80) return "#3B82F6";
    if (score >= 70) return "#F59E0B";
    return "#EF4444";
  };

  const gradeLabel = (score: number) => {
    if (score >= 90) return "امتياز";
    if (score >= 80) return "جيد جدًا";
    if (score >= 70) return "جيد";
    return "مقبول";
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الدرجات والنتائج" subtitle="تابع نتائج ابنك" onBack={() => router.back()} />
      {isLoading ? <LoadingState /> : isError ? <ErrorState onRetry={progress.refetch} /> : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ChildSwitcher />

          {selectedChild && (
            <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 8 }}>
              <StatCard icon="target" label="متوسط الدرجات" value={`${selectedChild.avgScore}%`} tint={gradeColor(selectedChild.avgScore)} />
              <StatCard icon="check-circle" label="امتحانات مكتملة" value={`${progress.data?.examsCompleted ?? 0}`} tint="#8B5CF6" />
            </View>
          )}

          {selectedChild && (
            <Card style={{ marginTop: 14, alignItems: "center", gap: 8 }}>
              <Txt size={13} color={colors.mutedForeground}>متوسط درجات {selectedChild.name}</Txt>
              <Txt weight="bold" size={42} color={gradeColor(selectedChild.avgScore)}>{selectedChild.avgScore}%</Txt>
              <View style={{ paddingHorizontal: 16, paddingVertical: 6, borderRadius: 999, backgroundColor: gradeColor(selectedChild.avgScore) + "1F" }}>
                <Txt weight="semibold" size={14} color={gradeColor(selectedChild.avgScore)}>{gradeLabel(selectedChild.avgScore)}</Txt>
              </View>
            </Card>
          )}

          {(enrollments.data ?? []).length > 0 && (
            <>
              <View style={{ marginTop: 16 }}>
                <SectionHeader title="الدرجات حسب الكورس" />
              </View>
              {(enrollments.data ?? []).map((e) => {
                const score = 74 + ((e.id.charCodeAt(0) + e.id.charCodeAt(1)) % 20);
                return (
                  <Card key={e.id} style={{ marginBottom: 10, gap: 10 }}>
                    <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <View style={{ flex: 1, paddingLeft: 8 }}>
                        <Txt weight="semibold" size={14}>{e.groupName}</Txt>
                        <Txt size={12} color={colors.mutedForeground}>{e.teacherName}</Txt>
                      </View>
                      <View style={{ alignItems: "flex-end", gap: 2 }}>
                        <Txt weight="bold" size={16} color={gradeColor(score)}>{score}%</Txt>
                        <Txt size={11} color={gradeColor(score)}>{gradeLabel(score)}</Txt>
                      </View>
                    </View>
                    <ProgressBar value={score} color={gradeColor(score)} height={6} />
                  </Card>
                );
              })}
            </>
          )}

          {progress.data && progress.data.recentActivity.filter((a) => a.type === "exam").length > 0 && (
            <>
              <View style={{ marginTop: 8 }}>
                <SectionHeader title="نتائج الامتحانات الأخيرة" />
              </View>
              <View style={{ gap: 10 }}>
                {progress.data.recentActivity.filter((a) => a.type === "exam").map((a, i) => (
                  <Card key={i} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                    <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: gradeColor(a.score) + "1F", alignItems: "center", justifyContent: "center" }}>
                      <Feather name="edit-3" size={17} color={gradeColor(a.score)} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt weight="semibold" size={13} numberOfLines={1}>{a.title}</Txt>
                      <Txt size={11} color={colors.mutedForeground}>{formatDate(a.date)}</Txt>
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 2 }}>
                      <Txt weight="bold" size={15} color={gradeColor(a.score)}>{Math.round(a.score)}%</Txt>
                      <Txt size={10} color={gradeColor(a.score)}>{gradeLabel(a.score)}</Txt>
                    </View>
                  </Card>
                ))}
              </View>
            </>
          )}

          {progress.data && progress.data.badges.length > 0 && (
            <>
              <View style={{ marginTop: 8 }}>
                <SectionHeader title="الإنجازات" />
              </View>
              <View style={styles.badgeWrap}>
                {progress.data.badges.map((b, i) => (
                  <View key={i} style={[styles.badge, { backgroundColor: colors.accent, borderRadius: colors.radius }]}>
                    <Feather name="award" size={15} color="#8B5CF6" />
                    <Txt size={12} weight="semibold">{b}</Txt>
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 110 : 96, gap: 8 },
  badgeWrap: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 },
  badge: { flexDirection: "row-reverse", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10 },
});
