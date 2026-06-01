import { Feather } from "@expo/vector-icons";
import { useClerk } from "@clerk/expo";
import { useGetParentById, getGetParentByIdQueryKey } from "@workspace/api-client-react";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/AppHeader";
import {
  Card,
  LoadingState,
  SectionHeader,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";

export default function ParentProfile() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, logout } = useSession();
  const { signOut } = useClerk();
  const parentId = session?.userId ?? "";

  const { data: parent, isLoading } = useGetParentById(parentId, {
    query: { enabled: !!parentId, queryKey: getGetParentByIdQueryKey(parentId) },
  });

  const doLogout = async () => {
    await logout();
    await signOut();
    router.replace("/");
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      void doLogout();
      return;
    }
    Alert.alert("تسجيل الخروج", "هل تريد تسجيل الخروج من حسابك؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "تسجيل الخروج", style: "destructive", onPress: () => void doLogout() },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="حسابي" subtitle="ولي الأمر" />
      {isLoading ? <LoadingState /> : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 110 : 96) }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.avatarSection}>
            <View style={[styles.avatarCircle, { backgroundColor: "#8B5CF61F" }]}>
              <Txt weight="bold" size={40} color="#8B5CF6">{session?.name?.charAt(0) ?? "و"}</Txt>
            </View>
            <Txt weight="bold" size={22} style={{ marginTop: 12 }}>{session?.name}</Txt>
            <Txt size={14} color={colors.mutedForeground}>{parent?.email}</Txt>
            <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6, marginTop: 6 }}>
              <Feather name="users" size={14} color="#8B5CF6" />
              <Txt size={13} color="#8B5CF6">
                {session?.childrenIds?.length ?? 0} {(session?.childrenIds?.length ?? 0) === 1 ? "ابن" : "أبناء"}
              </Txt>
            </View>
          </View>

          <SectionHeader title="الابن المتابَع" />
          <ChildSwitcher />

          {parent && (
            <>
              <View style={{ marginTop: 16 }}>
                <SectionHeader title="بيانات الحساب" />
              </View>
              <Card style={{ gap: 14 }}>
                <InfoRow icon="user" label="الاسم" value={parent.nameAr} />
                <InfoRow icon="mail" label="البريد الإلكتروني" value={parent.email} />
                <InfoRow icon="phone" label="رقم الهاتف" value={parent.phone} />
                <InfoRow icon="map-pin" label="المدينة" value={parent.city} />
              </Card>
            </>
          )}

          <View style={{ marginTop: 16 }}>
            <SectionHeader title="الحساب" />
          </View>
          <Card onPress={handleLogout} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
            <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: "#EF44441F", alignItems: "center", justifyContent: "center" }}>
              <Feather name="log-out" size={17} color="#EF4444" />
            </View>
            <Txt weight="semibold" size={15} color="#EF4444">تسجيل الخروج</Txt>
            <View style={{ flex: 1 }} />
            <Feather name="chevron-left" size={18} color="#EF4444" />
          </Card>
        </ScrollView>
      )}
    </View>
  );
}

function InfoRow({ icon, label, value }: { icon: keyof typeof Feather.glyphMap; label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
      <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: "#8B5CF61F", alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={15} color="#8B5CF6" />
      </View>
      <View style={{ flex: 1 }}>
        <Txt size={11} color={colors.mutedForeground}>{label}</Txt>
        <Txt size={14} weight="semibold">{value}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 8 },
  avatarSection: { alignItems: "center", paddingVertical: 24 },
  avatarCircle: { width: 88, height: 88, borderRadius: 24, alignItems: "center", justifyContent: "center" },
});
