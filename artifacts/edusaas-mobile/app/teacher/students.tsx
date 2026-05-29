import { Feather } from "@expo/vector-icons";
import { useGetStudents } from "@workspace/api-client-react";
import React, { useMemo, useState } from "react";
import { FlatList, Platform, StyleSheet, TextInput, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { statusTone, tStatus } from "@/lib/format";

export default function TeacherStudents() {
  const colors = useColors();
  const { session } = useSession();
  const id = session?.userId ?? "";
  const [q, setQ] = useState("");
  const { data, isLoading, isError, refetch } = useGetStudents(
    { teacherId: id },
  );

  const students = useMemo(() => {
    const list = data ?? [];
    if (!q.trim()) return list;
    return list.filter((s) => s.nameAr.includes(q.trim()));
  }, [data, q]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الطلاب" subtitle={`${data?.length ?? 0} طالب`} />

      <View style={styles.searchWrap}>
        <View style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="ابحث باسم الطالب"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground, fontFamily: "Cairo_400Regular" }]}
            textAlign="right"
          />
        </View>
      </View>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          scrollEnabled={students.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState icon="users" title="مفيش طلاب" />}
          renderItem={({ item }) => (
            <Card style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <Avatar name={item.nameAr} size={46} />
              <View style={{ flex: 1, gap: 3 }}>
                <Txt weight="bold" size={15} numberOfLines={1}>
                  {item.nameAr}
                </Txt>
                <Txt size={12} color={colors.mutedForeground}>
                  {item.gradeAr ?? item.grade}
                </Txt>
              </View>
              <View style={{ alignItems: "center", gap: 4 }}>
                <Txt weight="bold" size={15} color={colors.secondary}>
                  {Math.round(item.avgScore ?? 0)}%
                </Txt>
                <Badge label={tStatus(item.status)} tone={statusTone(item.status)} />
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrap: { paddingHorizontal: 20, paddingVertical: 12 },
  search: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
  },
  input: { flex: 1, fontSize: 14, height: "100%" },
  list: { paddingHorizontal: 20, paddingBottom: Platform.OS === "web" ? 110 : 96 },
});
