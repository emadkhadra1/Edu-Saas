import { Feather } from "@expo/vector-icons";
import { useGetLessons } from "@workspace/api-client-react";
import React, { useMemo, useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, View } from "react-native";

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
import { formatDuration, tLessonType } from "@/lib/format";

const FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "video", label: "فيديو" },
  { key: "live", label: "بث" },
  { key: "document", label: "مستند" },
];

const TYPE_ICON: Record<string, keyof typeof Feather.glyphMap> = {
  video: "play",
  live: "radio",
  document: "file-text",
};

export default function StudentLessons() {
  const colors = useColors();
  const { session } = useSession();
  const studentId = session?.userId ?? "";
  const [filter, setFilter] = useState("all");
  const { data, isLoading, isError, refetch } = useGetLessons({ studentId });

  const lessons = useMemo(() => {
    const published = (data ?? []).filter((l) => l.status === "published");
    if (filter === "all") return published;
    return published.filter((l) => l.type === filter);
  }, [data, filter]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الدروس" subtitle="تابع دروسك المسجلة والمباشرة" />

      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.card,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Txt
                size={13}
                weight="semibold"
                color={active ? "#fff" : colors.mutedForeground}
              >
                {f.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>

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
          ListEmptyComponent={
            <EmptyState icon="play-circle" title="مفيش دروس متاحة" subtitle="هتظهر هنا أول ما المدرّس ينشر دروس" />
          }
          renderItem={({ item }) => (
            <Card style={{ flexDirection: "row-reverse", gap: 12, marginBottom: 12 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  backgroundColor: colors.primary + "1A",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Feather name={TYPE_ICON[item.type] ?? "book"} size={24} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Txt weight="bold" size={15} numberOfLines={2}>
                  {item.titleAr}
                </Txt>
                <View style={styles.metaRow}>
                  <Badge label={tLessonType(item.type)} tone="info" />
                  <View style={styles.meta}>
                    <Feather name="clock" size={13} color={colors.mutedForeground} />
                    <Txt size={12} color={colors.mutedForeground}>
                      {formatDuration(item.duration)}
                    </Txt>
                  </View>
                </View>
                <Txt size={12} color={colors.mutedForeground} numberOfLines={1}>
                  {item.subject}
                  {item.teacherName ? ` • بواسطة ${item.teacherName}` : ""}
                </Txt>
                {item.groupName ? (
                  <View style={styles.meta}>
                    <Feather name="users" size={12} color={colors.mutedForeground} />
                    <Txt size={12} color={colors.mutedForeground} numberOfLines={1}>
                      {item.groupName}
                    </Txt>
                  </View>
                ) : null}
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: "row-reverse",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  list: { paddingHorizontal: 20, paddingBottom: Platform.OS === "web" ? 110 : 96 },
  metaRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
});
