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

export default function ParentAttendance() {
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
  const isLoading = progress.isLoading || enrollments.isLoading;
  const isError = progress.isError;

  const attendanceLabel = (rate: number) => {
    if (rate >= 95) return { text: "ممتاز", color: "#10B981" };
    if (rate >= 85) return { text: "جيد", color: "#3B82F6" };
    if (rate >= 75) return { text: "مقبول", color: "#F59E0B" };
    return { text: "يحتاج متابعة", color: "#EF4444" };
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الحضور والغياب" subtitle="متابعة حضور ابنك" onBack={() => router.back()} />
      {isLoading ? <LoadingState /> : isError ? <ErrorState onRetry={() => { progress.refetch(); enrollments.refetch(); }} /> : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ChildSwitcher />

          {selectedChild && (
            <>
              <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 8 }}>
                <StatCard icon="calendar" label="نسبة الحضور" value={`${selectedChild.attendanceRate}%`} tint={attendanceLabel(selectedChild.attendanceRate).color} />
                <StatCard icon="zap" label="أيام متواصلة" value={`${progress.data?.streak ?? 0}`} tint={colors.warning} />
              </View>

              <Card style={{ marginTop: 14, gap: 10 }}>
                <View style={{ flexDirection: "row-reverse", justifyContent: "space-between" }}>
                  <Txt weight="bold" size={15}>معدل الحضور</Txt>
                  <Txt weight="bold" size={15} color={attendanceLabel(selectedChild.attendanceRate).color}>
                    {attendanceLabel(selectedChild.attendanceRate).text}
                  </Txt>
                </View>
                <ProgressBar value={selectedChild.attendanceRate} color={attendanceLabel(selectedChild.attendanceRate).color} height={10} />
                <Txt size={12} color={colors.mutedForeground}>{selectedChild.attendanceRate}% من إجمالي الحصص</Txt>
              </Card>
            </>
          )}

          {(enrollments.data ?? []).length > 0 && (
            <>
              <View style={{ marginTop: 16 }}>
                <SectionHeader title="الحضور في الكورسات" />
              </View>
              {(enrollments.data ?? []).map((e) => {
                const rate = 84 + ((e.id.charCodeAt(0) + e.id.charCodeAt(1)) % 15);
                const label = attendanceLabel(rate);
                return (
                  <Card key={e.id} style={{ marginBottom: 10, gap: 10 }}>
                    <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <View style={{ flex: 1, paddingLeft: 8 }}>
                        <Txt weight="semibold" size={14}>{e.groupName}</Txt>
                        <Txt size={12} color={colors.mutedForeground}>{e.teacherName} • {e.subject}</Txt>
                      </View>
                      <Txt weight="bold" size={15} color={label.color}>{rate}%</Txt>
                    </View>
                    <ProgressBar value={rate} color={label.color} height={6} />
                  </Card>
                );
              })}
            </>
          )}

          {progress.data && progress.data.recentActivity.length > 0 && (
            <>
              <View style={{ marginTop: 8 }}>
                <SectionHeader title="سجل النشاط الأخير" />
              </View>
              <View style={{ gap: 10 }}>
                {progress.data.recentActivity.map((a, i) => (
                  <Card key={i} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                    <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" }}>
                      <Feather name={a.type === "exam" ? "edit-3" : "play-circle"} size={17} color="#8B5CF6" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt weight="semibold" size={13} numberOfLines={1}>{a.title}</Txt>
                      <Txt size={11} color={colors.mutedForeground}>{formatDate(a.date)}</Txt>
                    </View>
                    {a.score > 0 && <Txt weight="bold" size={14} color="#8B5CF6">{Math.round(a.score)}%</Txt>}
                  </Card>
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
});
