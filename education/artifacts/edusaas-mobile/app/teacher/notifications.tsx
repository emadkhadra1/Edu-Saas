import { Feather } from "@expo/vector-icons";
import { useGetNotifications } from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React from "react";
import { FlatList, Platform, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import { Card, EmptyState, ErrorState, LoadingState, Txt } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatRelative } from "@/lib/format";

const ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  payment: "credit-card",
  exam: "edit-3",
  lesson: "play-circle",
  system: "settings",
  ai: "cpu",
  attendance: "calendar",
};

export default function TeacherNotifications() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const id = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetNotifications(
    { userId: id },
  );
  const items = data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الإشعارات" onBack={() => router.back()} />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          scrollEnabled={items.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState icon="bell" title="مفيش إشعارات" />}
          renderItem={({ item }) => (
            <Card
              style={{
                flexDirection: "row-reverse",
                gap: 12,
                marginBottom: 10,
                backgroundColor: item.read ? colors.card : colors.accent,
              }}
            >
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 11,
                  backgroundColor: colors.primary + "1A",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Feather name={ICONS[item.type] ?? "bell"} size={19} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
                  <Txt weight="bold" size={14} numberOfLines={1} style={{ flex: 1 }}>
                    {item.titleAr}
                  </Txt>
                  {!item.read ? (
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} />
                  ) : null}
                </View>
                <Txt size={13} color={colors.mutedForeground} numberOfLines={2}>
                  {item.messageAr}
                </Txt>
                <Txt size={11} color={colors.mutedForeground} style={{ marginTop: 2 }}>
                  {formatRelative(item.createdAt)}
                </Txt>
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: Platform.OS === "web" ? 40 : 32 },
});
