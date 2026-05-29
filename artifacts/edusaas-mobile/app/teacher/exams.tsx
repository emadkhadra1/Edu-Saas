import { Feather } from "@expo/vector-icons";
import { useGetExams } from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React from "react";
import { FlatList, Platform, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { statusTone, tExamStatus, tExamType } from "@/lib/format";

export default function TeacherExams() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const id = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetExams(
    { teacherId: id },
  );
  const exams = data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الاختبارات" subtitle={`${exams.length} اختبار`} />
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
          ListHeaderComponent={
            <PrimaryButton
              label="توليد اختبار بالذكاء الاصطناعي"
              icon="cpu"
              onPress={() => router.push("/teacher/ai")}
              style={{ marginBottom: 16 }}
            />
          }
          ListEmptyComponent={<EmptyState icon="edit-3" title="مفيش اختبارات" subtitle="أنشئ أول اختبار ليك" />}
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
                  <Txt size={12} color={colors.mutedForeground} style={{ marginTop: 2 }}>
                    {item.subject}
                  </Txt>
                </View>
                <Badge label={tExamStatus(item.status)} tone={statusTone(item.status)} />
              </View>
              <View style={[styles.stats, { borderTopColor: colors.border }]}>
                <Stat icon="help-circle" value={`${item.questionsCount}`} label="سؤال" />
                <Stat icon="users" value={`${item.submissionsCount ?? 0}`} label="تسليم" />
                <Stat icon="award" value={`${Math.round(item.avgScore ?? 0)}%`} label="المتوسط" />
                <Badge label={tExamType(item.type)} tone="info" />
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

function Stat({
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
    <View style={{ flex: 1, alignItems: "center", gap: 3 }}>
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
  stats: {
    flexDirection: "row-reverse",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
  },
});
