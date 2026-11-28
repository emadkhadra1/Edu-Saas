import { Feather } from "@expo/vector-icons";
import { useClerk } from "@clerk/expo";
import { useGetTeacherById, useGetTeacherStats } from "@workspace/api-client-react";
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
import { formatEGP, statusTone, tPlan, tStatus } from "@/lib/format";

export default function TeacherProfile() {
  const colors = useColors();
  const router = useRouter();
  const { session, logout } = useSession();
  const { signOut } = useClerk();
  const id = session?.userId ?? "";
  const teacher = useGetTeacherById(id);
  const stats = useGetTeacherStats(id);
  const data = teacher.data;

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
      {teacher.isLoading ? (
        <LoadingState />
      ) : teacher.isError || !data ? (
        <ErrorState onRetry={() => teacher.refetch()} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Card style={{ alignItems: "center", gap: 8 }}>
            <Avatar name={data.nameAr} size={84} tone="secondary" />
            <Txt weight="bold" size={20} style={{ marginTop: 6 }}>
              {data.nameAr}
            </Txt>
            <Txt size={14} color={colors.mutedForeground}>
              {data.subjectAr ?? data.subject}
            </Txt>
            <View style={{ flexDirection: "row-reverse", gap: 8 }}>
              <Badge label={tPlan(data.plan)} tone="info" />
              <Badge label={tStatus(data.status)} tone={statusTone(data.status)} />
            </View>
          </Card>

          <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 14 }}>
            <StatCard icon="star" label="التقييم" value={(data.rating ?? 0).toFixed(1)} tint={colors.warning} />
            <StatCard icon="users" label="الطلاب" value={`${data.studentsCount ?? 0}`} tint={colors.primary} />
          </View>
          <View style={{ marginTop: 12 }}>
            <StatCard
              icon="dollar-sign"
              label="إجمالي الأرباح"
              value={formatEGP(stats.data?.totalRevenue ?? data.monthlyEarnings ?? 0)}
              tint={colors.secondary}
            />
          </View>

          {data.bioAr || data.bio ? (
            <Card style={{ marginTop: 14, gap: 6 }}>
              <Txt weight="bold" size={14}>
                نبذة
              </Txt>
              <Txt size={13} color={colors.mutedForeground} style={{ lineHeight: 22 }}>
                {data.bioAr ?? data.bio}
              </Txt>
            </Card>
          ) : null}

          <Card style={{ marginTop: 14, padding: 0 }}>
            <InfoRow icon="mail" label="البريد الإلكتروني" value={data.email} />
            {data.phone ? <InfoRow icon="phone" label="رقم الهاتف" value={data.phone} /> : null}
            {data.city ? <InfoRow icon="map-pin" label="المدينة" value={data.city} last /> : null}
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
