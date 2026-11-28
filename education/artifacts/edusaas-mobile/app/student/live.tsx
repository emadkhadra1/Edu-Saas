import { Feather } from "@expo/vector-icons";
import { useGetLiveSessions } from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, FlatList, Platform, StyleSheet, View } from "react-native";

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
import { formatDate, formatDuration, formatTime, statusTone, tLiveStatus } from "@/lib/format";

export default function StudentLive() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const studentId = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetLiveSessions({ studentId });
  const sessions = data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="البث المباشر" subtitle="الحصص المباشرة والمجدولة" onBack={() => router.back()} />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item) => item.id}
          scrollEnabled={sessions.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState icon="video" title="مفيش بث مباشر حالياً" subtitle="الحصص المباشرة هتظهر هنا" />
          }
          renderItem={({ item }) => {
            const isLive = item.status === "live";
            return (
              <Card style={{ marginBottom: 12, gap: 12 }}>
                <View style={{ flexDirection: "row-reverse", alignItems: "flex-start", gap: 12 }}>
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      backgroundColor: isLive ? colors.destructive + "22" : colors.primary + "1A",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather name="video" size={22} color={isLive ? colors.destructive : colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt weight="bold" size={15} numberOfLines={2}>
                      {item.titleAr}
                    </Txt>
                    <Txt size={12} color={colors.mutedForeground} style={{ marginTop: 2 }}>
                      {item.teacherName ?? item.subject}
                    </Txt>
                  </View>
                  <Badge label={tLiveStatus(item.status)} tone={statusTone(item.status)} />
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.meta}>
                    <Feather name="calendar" size={13} color={colors.mutedForeground} />
                    <Txt size={12} color={colors.mutedForeground}>
                      {formatDate(item.scheduledAt)}
                    </Txt>
                  </View>
                  <View style={styles.meta}>
                    <Feather name="clock" size={13} color={colors.mutedForeground} />
                    <Txt size={12} color={colors.mutedForeground}>
                      {formatTime(item.scheduledAt)} · {formatDuration(item.duration)}
                    </Txt>
                  </View>
                </View>

                {isLive ? (
                  <PrimaryButton
                    label="ادخل الحصة"
                    icon="log-in"
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      Alert.alert("الحصة المباشرة", "جاري فتح الحصة (نسخة تجريبية)");
                    }}
                  />
                ) : null}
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
  metaRow: { flexDirection: "row-reverse", justifyContent: "space-between", flexWrap: "wrap", gap: 8 },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 5 },
});
