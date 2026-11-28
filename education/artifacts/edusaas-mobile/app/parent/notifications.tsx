import { Feather } from "@expo/vector-icons";
import { useListParentNotifications, getListParentNotificationsQueryKey } from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatDate } from "@/lib/format";

const TYPE_ICONS: Record<string, { icon: keyof typeof Feather.glyphMap; color: string; bg: string }> = {
  payment: { icon: "credit-card", color: "#10B981", bg: "#10B9811F" },
  exam: { icon: "edit-3", color: "#3B82F6", bg: "#3B82F61F" },
  lesson: { icon: "play-circle", color: "#8B5CF6", bg: "#8B5CF61F" },
  system: { icon: "settings", color: "#6B7280", bg: "#6B72801F" },
  assignment: { icon: "clipboard", color: "#F59E0B", bg: "#F59E0B1F" },
};

export default function ParentNotifications() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const parentId = session?.userId ?? "";

  const { data: notifications = [], isLoading, isError, refetch } = useListParentNotifications(parentId, {
    query: { enabled: !!parentId, queryKey: getListParentNotificationsQueryKey(parentId) },
  });

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="الإشعارات" subtitle={unread > 0 ? `${unread} غير مقروءة` : "كل الإشعارات"} onBack={() => router.back()} />
      {isLoading ? <LoadingState /> : isError ? <ErrorState onRetry={refetch} /> : notifications.length === 0 ? (
        <EmptyState icon="bell" title="مفيش إشعارات دلوقتي" />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {notifications.map((n) => {
            const cfg = TYPE_ICONS[n.type] ?? TYPE_ICONS.system;
            return (
              <Card key={n.id} style={[styles.card, ...(n.read ? [] : [{ borderColor: "#8B5CF633", borderWidth: 1.5 }])]}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: cfg.bg, alignItems: "center", justifyContent: "center" }}>
                  <Feather name={cfg.icon} size={18} color={cfg.color} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
                    <Txt weight="bold" size={14} style={{ flex: 1 }} numberOfLines={1}>{n.titleAr || n.title}</Txt>
                    {!n.read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: "#8B5CF6" }} />}
                  </View>
                  <Txt size={12} color={colors.mutedForeground} numberOfLines={2}>{n.messageAr || n.message}</Txt>
                  <Txt size={10} color={colors.mutedForeground}>{formatDate(n.createdAt)}</Txt>
                </View>
              </Card>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 110 : 96, gap: 10 },
  card: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 12 },
});
