import { Feather } from "@expo/vector-icons";
import { useGetAssignments } from "@workspace/api-client-react";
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
  ProgressBar,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatDate, statusTone, tAssignmentStatus } from "@/lib/format";

export default function TeacherAssignments() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const id = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetAssignments(
    { teacherId: id },
  );
  const assignments = data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الواجبات" subtitle="واجبات طلابك ونسب التسليم" onBack={() => router.back()} />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={assignments}
          keyExtractor={(item) => item.id}
          scrollEnabled={assignments.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState icon="clipboard" title="مفيش واجبات" subtitle="أنشئ أول واجب لطلابك" />}
          renderItem={({ item }) => {
            const pct = item.totalStudents
              ? (item.submissionsCount / item.totalStudents) * 100
              : 0;
            return (
              <Card style={{ marginBottom: 12, gap: 12 }}>
                <View style={{ flexDirection: "row-reverse", alignItems: "flex-start", gap: 12 }}>
                  <View
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 12,
                      backgroundColor: colors.warning + "22",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather name="clipboard" size={22} color={colors.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt weight="bold" size={15} numberOfLines={2}>
                      {item.titleAr}
                    </Txt>
                    <Txt size={12} color={colors.mutedForeground} style={{ marginTop: 2 }}>
                      {item.subject}
                    </Txt>
                  </View>
                  <Badge label={tAssignmentStatus(item.status)} tone={statusTone(item.status)} />
                </View>

                <View style={{ gap: 6 }}>
                  <View style={{ flexDirection: "row-reverse", justifyContent: "space-between" }}>
                    <Txt size={12} color={colors.mutedForeground}>
                      {item.submissionsCount} من {item.totalStudents} سلّموا
                    </Txt>
                    <Txt size={12} weight="semibold" color={colors.primary}>
                      {Math.round(pct)}%
                    </Txt>
                  </View>
                  <ProgressBar value={pct} height={7} />
                </View>

                <View style={styles.due}>
                  <Feather name="calendar" size={13} color={colors.mutedForeground} />
                  <Txt size={12} color={colors.mutedForeground}>
                    آخر موعد: {formatDate(item.dueDate)}
                  </Txt>
                </View>
              </Card>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: Platform.OS === "web" ? 40 : 32 },
  due: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
});
