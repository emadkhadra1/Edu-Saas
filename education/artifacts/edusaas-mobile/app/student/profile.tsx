import { Feather } from "@expo/vector-icons";
import { useClerk } from "@clerk/expo";
import { useGetStudentById } from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Avatar,
  Badge,
  Card,
  ErrorState,
  LoadingState,
  StatCard,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { statusTone, tStatus } from "@/lib/format";

export default function StudentProfile() {
  const colors = useColors();
  const router = useRouter();
  const { session, logout } = useSession();
  const { signOut } = useClerk();
  const id = session?.userId ?? "";
  const { data, isLoading, isError, refetch } = useGetStudentById(id, {
  });

  const onLogout = () => {
    Alert.alert("تسجيل الخروج", "متأكد إنك عايز تخرج؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "خروج",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await logout();
          await signOut();
          router.replace("/");
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="حسابي" />
      {isLoading ? (
        <LoadingState />
      ) : isError || !data ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Card style={{ alignItems: "center", gap: 8 }}>
            <Avatar name={data.nameAr} size={84} />
            <Txt weight="bold" size={20} style={{ marginTop: 6 }}>
              {data.nameAr}
            </Txt>
            <Txt size={14} color={colors.mutedForeground}>
              {data.gradeAr ?? data.grade}
            </Txt>
            <Badge label={tStatus(data.status)} tone={statusTone(data.status)} />
          </Card>

          <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 14 }}>
            <StatCard icon="target" label="متوسط الدرجات" value={`${Math.round(data.avgScore ?? 0)}%`} tint={colors.primary} />
            <StatCard icon="calendar" label="نسبة الحضور" value={`${Math.round(data.attendanceRate ?? 0)}%`} tint={colors.secondary} />
          </View>

          <Card style={{ marginTop: 14, gap: 2, padding: 0 }}>
            <InfoRow icon="mail" label="البريد الإلكتروني" value={data.email} />
            {data.phone ? <InfoRow icon="phone" label="رقم الهاتف" value={data.phone} /> : null}
            {data.city ? <InfoRow icon="map-pin" label="المدينة" value={data.city} /> : null}
            {data.parentName ? <InfoRow icon="users" label="ولي الأمر" value={data.parentName} /> : null}
            {data.parentPhone ? <InfoRow icon="phone-call" label="هاتف ولي الأمر" value={data.parentPhone} last /> : null}
          </Card>

          <Pressable
            onPress={onLogout}
            style={({ pressed }) => [
              styles.logout,
              { borderColor: colors.destructive, borderRadius: colors.radius, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="log-out" size={18} color={colors.destructive} />
            <Txt weight="bold" size={15} color={colors.destructive}>
              تسجيل الخروج
            </Txt>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  last,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.infoRow,
        { borderBottomColor: colors.border, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth },
      ]}
    >
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, flex: 1 }}>
        <Feather name={icon} size={18} color={colors.mutedForeground} />
        <Txt size={13} color={colors.mutedForeground}>
          {label}
        </Txt>
      </View>
      <Txt size={13} weight="semibold" numberOfLines={1} style={{ maxWidth: "55%" }} align="left">
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 110 : 96 },
  infoRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  logout: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderWidth: 1.5,
    marginTop: 20,
  },
});
