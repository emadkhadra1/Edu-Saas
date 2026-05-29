import { Feather } from "@expo/vector-icons";
import { useGetLessons } from "@workspace/api-client-react";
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
import { formatDuration, statusTone, tLessonStatus, tLessonType } from "@/lib/format";

const TYPE_ICON: Record<string, keyof typeof Feather.glyphMap> = {
  video: "play",
  live: "radio",
  document: "file-text",
};

export default function TeacherLessons() {
  const colors = useColors();
  const { session } = useSession();
  const id = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetLessons(
    { teacherId: id },
  );
  const lessons = data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الدروس" subtitle={`${lessons.length} درس`} />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={lessons}
          keyExtractor={(item) => item.id}
          scrollEnabled={lessons.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState icon="play-circle" title="مفيش دروس" subtitle="ابدأ بإضافة أول درس ليك" />}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: 12, gap: 12 }}>
              <View style={{ flexDirection: "row-reverse", gap: 12 }}>
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 13,
                    backgroundColor: colors.primary + "1A",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Feather name={TYPE_ICON[item.type] ?? "book"} size={23} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 5 }}>
                  <Txt weight="bold" size={15} numberOfLines={2}>
                    {item.titleAr}
                  </Txt>
                  <View style={{ flexDirection: "row-reverse", gap: 8, flexWrap: "wrap" }}>
                    <Badge label={tLessonType(item.type)} tone="info" />
                    <Badge label={tLessonStatus(item.status)} tone={statusTone(item.status)} />
                  </View>
                </View>
              </View>
              <View style={[styles.stats, { borderTopColor: colors.border }]}>
                <Stat icon="users" value={`${item.studentsCount}`} label="طالب" />
                <Stat icon="eye" value={`${item.viewsCount ?? 0}`} label="مشاهدة" />
                <Stat icon="clock" value={formatDuration(item.duration)} label="المدة" />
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
  stats: { flexDirection: "row-reverse", borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 },
});
