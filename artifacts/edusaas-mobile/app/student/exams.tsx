import { Feather } from "@expo/vector-icons";
import { useGetExams } from "@workspace/api-client-react";
import React from "react";
import { FlatList, Platform, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatDate, formatDuration, tExamType } from "@/lib/format";

export default function StudentExams() {
  const colors = useColors();
  const { session } = useSession();
  const studentId = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetExams({
    studentId,
    status: "published",
  });
  const exams = data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الاختبارات" subtitle="الاختبارات المتاحة ليك" />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={exams}
          keyExtractor={(item) => item.id}
          scrollEnabled={exams.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState icon="edit-3" title="مفيش اختبارات متاحة" subtitle="هتلاقي اختباراتك هنا أول ما تتنشر" />
          }
          renderItem={({ item }) => (
            <Card style={{ marginBottom: 12, gap: 12 }}>
              <View style={{ flexDirection: "row-reverse", alignItems: "flex-start", gap: 12 }}>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: colors.secondary + "1A",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Feather name="file-text" size={22} color={colors.secondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt weight="bold" size={15} numberOfLines={2}>
                    {item.titleAr}
                  </Txt>
                  <Txt size={12} color={colors.mutedForeground} style={{ marginTop: 2 }} numberOfLines={1}>
                    {item.subject}
                    {item.teacherName ? ` • ${item.teacherName}` : ""}
                  </Txt>
                  {item.groupName ? (
                    <Txt size={11} color={colors.mutedForeground} style={{ marginTop: 2 }} numberOfLines={1}>
                      {item.groupName}
                    </Txt>
                  ) : null}
                </View>
                <Badge label={tExamType(item.type)} tone="info" />
              </View>

              <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
                <ExamStat icon="help-circle" value={`${item.questionsCount}`} label="سؤال" />
                <ExamStat icon="clock" value={formatDuration(item.duration)} label="المدة" />
                <ExamStat icon="award" value={`${item.totalMarks}`} label="الدرجة" />
              </View>

              {item.scheduledAt ? (
                <View style={styles.schedule}>
                  <Feather name="calendar" size={14} color={colors.primary} />
                  <Txt size={12} color={colors.primary} weight="semibold">
                    {formatDate(item.scheduledAt)}
                  </Txt>
                </View>
              ) : null}
            </Card>
          )}
        />
      )}
    </View>
  );
}

function ExamStat({
  icon,
  value,
  label,
}: {
  icon: keyof typeof Feather.glyphMap;
  value: string;
  label: string;
}) {
  const colors = useColors();
  return (
    <View style={{ alignItems: "center", flex: 1, gap: 3 }}>
      <Feather name={icon} size={16} color={colors.mutedForeground} />
      <Txt weight="bold" size={14}>
        {value}
      </Txt>
      <Txt size={11} color={colors.mutedForeground}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: Platform.OS === "web" ? 110 : 96 },
  statsRow: {
    flexDirection: "row-reverse",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
  },
  schedule: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
});
