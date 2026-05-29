import { Feather } from "@expo/vector-icons";
import { useGetAssignments } from "@workspace/api-client-react";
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
import { formatDate, statusTone, tAssignmentStatus } from "@/lib/format";

export default function StudentAssignments() {
  const colors = useColors();
  const { session } = useSession();
  const id = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetAssignments(
    { studentId: id },
  );
  const assignments = data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الواجبات" subtitle="واجباتك ومواعيد تسليمها" />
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
          ListEmptyComponent={
            <EmptyState icon="clipboard" title="مفيش واجبات حالياً" subtitle="مبروك! مفيش واجبات مطلوبة دلوقتي" />
          }
          renderItem={({ item }) => {
            const due = new Date(item.dueDate).getTime();
            const overdue = item.status === "active" && due < Date.now();
            return (
              <Card style={{ marginBottom: 12, gap: 10 }}>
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
                  <Badge label={tAssignmentStatus(item.status)} tone={statusTone(item.status)} />
                </View>
                <View style={[styles.footer, { borderTopColor: colors.border }]}>
                  <View style={styles.due}>
                    <Feather
                      name="calendar"
                      size={14}
                      color={overdue ? colors.destructive : colors.mutedForeground}
                    />
                    <Txt
                      size={12}
                      weight="semibold"
                      color={overdue ? colors.destructive : colors.mutedForeground}
                    >
                      {overdue ? "فات الموعد: " : "آخر موعد: "}
                      {formatDate(item.dueDate)}
                    </Txt>
                  </View>
                  {item.maxScore ? (
                    <Txt size={12} color={colors.mutedForeground}>
                      {item.maxScore} درجة
                    </Txt>
                  ) : null}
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
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: Platform.OS === "web" ? 110 : 96 },
  footer: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
  },
  due: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
});
