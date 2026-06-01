import { Feather } from "@expo/vector-icons";
import { useAuth } from "@clerk/expo";
import {
  useGetStudents,
  useGetTeachers,
  useGetParents,
} from "@workspace/api-client-react";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Avatar,
  Badge,
  Card,
  LoadingState,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { type Role, useSession } from "@/context/SessionContext";
import { tStatus, statusTone } from "@/lib/format";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session, ready, login } = useSession();
  const { isLoaded, isSignedIn } = useAuth();
  const [role, setRole] = useState<Role | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!isLoaded || !ready) return <LoadingState />;
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />;

  if (session) {
    if (session.role === "teacher") return <Redirect href="/teacher" />;
    if (session.role === "parent") return <Redirect href="/parent" />;
    return <Redirect href="/student" />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[colors.primary, "#3730A3", colors.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: topPad + 32 }]}
      >
        <View style={styles.logoBadge}>
          <Feather name="book-open" size={30} color="#fff" />
        </View>
        <Txt weight="bold" size={30} color="#fff" align="center">
          EduSaaS
        </Txt>
        <Txt size={15} color="rgba(255,255,255,0.9)" align="center" style={{ marginTop: 6 }}>
          منصة التعليم الذكية للمدرّسين والطلاب
        </Txt>
      </LinearGradient>

      {!role ? (
        <View style={styles.body}>
          <Txt weight="bold" size={20} style={{ marginBottom: 4 }}>
            اختار نوع حسابك
          </Txt>
          <Txt size={14} color={colors.mutedForeground} style={{ marginBottom: 20 }}>
            هندخّلك على لوحة التحكم المناسبة ليك
          </Txt>

          <RoleCard
            icon="user"
            title="طالب"
            subtitle="تابع دروسك واختباراتك وتقدّمك"
            tint={colors.primary}
            onPress={() => {
              Haptics.selectionAsync();
              setRole("student");
            }}
          />
          <RoleCard
            icon="briefcase"
            title="مدرّس"
            subtitle="إدارة طلابك ومحتواك وأرباحك"
            tint={colors.secondary}
            onPress={() => {
              Haptics.selectionAsync();
              setRole("teacher");
            }}
          />
          <RoleCard
            icon="users"
            title="ولي الأمر"
            subtitle="تابع أداء ابنك وحضوره ودرجاته"
            tint="#8B5CF6"
            onPress={() => {
              Haptics.selectionAsync();
              setRole("parent");
            }}
          />
        </View>
      ) : (
        <AccountPicker
          role={role}
          onBack={() => setRole(null)}
          onPick={async (userId, name, extra) => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await login({
              role,
              userId,
              name,
              childrenIds: extra?.childrenIds,
              selectedChildId: extra?.childrenIds?.[0] ?? null,
            });
            if (role === "teacher") router.replace("/teacher");
            else if (role === "parent") router.replace("/parent");
            else router.replace("/student");
          }}
        />
      )}
    </View>
  );
}

function RoleCard({
  icon,
  title,
  subtitle,
  tint,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle: string;
  tint: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Card onPress={onPress} style={{ marginBottom: 14, flexDirection: "row-reverse", alignItems: "center", gap: 14 }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          backgroundColor: tint + "1F",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name={icon} size={24} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt weight="bold" size={17}>
          {title}
        </Txt>
        <Txt size={13} color={colors.mutedForeground} style={{ marginTop: 2 }}>
          {subtitle}
        </Txt>
      </View>
      <Feather name="chevron-left" size={22} color={colors.mutedForeground} />
    </Card>
  );
}

function AccountPicker({
  role,
  onBack,
  onPick,
}: {
  role: Role;
  onBack: () => void;
  onPick: (userId: string, name: string, extra?: { childrenIds?: string[] }) => void;
}) {
  const colors = useColors();
  const teachers = useGetTeachers();
  const students = useGetStudents();
  const parents = useGetParents();
  const isTeacher = role === "teacher";
  const isParent = role === "parent";
  const isLoading = isTeacher ? teachers.isLoading : isParent ? parents.isLoading : students.isLoading;
  const list = isTeacher ? teachers.data ?? [] : isParent ? parents.data ?? [] : students.data ?? [];

  return (
    <View style={styles.body}>
      <Pressable onPress={onBack} hitSlop={8} style={styles.backRow}>
        <Feather name="chevron-right" size={20} color={colors.primary} />
        <Txt color={colors.primary} weight="semibold" size={14}>
          رجوع
        </Txt>
      </Pressable>
      <Txt weight="bold" size={20} style={{ marginBottom: 4 }}>
        {isTeacher ? "اختار حساب المدرّس" : isParent ? "اختار حساب ولي الأمر" : "اختار حساب الطالب"}
      </Txt>
      <Txt size={14} color={colors.mutedForeground} style={{ marginBottom: 16 }}>
        حسابات تجريبية للمعاينة
      </Txt>

      {isLoading ? (
        <LoadingState />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          {list.map((p) => {
            if (isParent) {
              const parent = p as { id: string; nameAr: string; childrenIds: string[]; city: string };
              return (
                <Card
                  key={parent.id}
                  onPress={() => onPick(parent.id, parent.nameAr, { childrenIds: parent.childrenIds })}
                  style={{ marginBottom: 10, flexDirection: "row-reverse", alignItems: "center", gap: 12 }}
                >
                  <Avatar name={parent.nameAr} size={44} tone="primary" />
                  <View style={{ flex: 1 }}>
                    <Txt weight="semibold" size={15}>
                      {parent.nameAr}
                    </Txt>
                    <Txt size={12} color={colors.mutedForeground} style={{ marginTop: 2 }}>
                      {parent.childrenIds.length} {parent.childrenIds.length === 1 ? "ابن" : "أبناء"} • {parent.city}
                    </Txt>
                  </View>
                  <Badge label={`${parent.childrenIds.length} أبناء`} tone="info" />
                </Card>
              );
            }
            const name = (p as { nameAr: string }).nameAr;
            const sub = isTeacher
              ? (p as { subjectAr?: string; subject: string }).subjectAr ??
                (p as { subject: string }).subject
              : (p as { gradeAr?: string; grade: string }).gradeAr ??
                (p as { grade: string }).grade;
            const status = (p as { status: string }).status;
            return (
              <Card
                key={(p as { id: string }).id}
                onPress={() => onPick((p as { id: string }).id, name)}
                style={{ marginBottom: 10, flexDirection: "row-reverse", alignItems: "center", gap: 12 }}
              >
                <Avatar name={name} size={44} tone={isTeacher ? "secondary" : "primary"} />
                <View style={{ flex: 1 }}>
                  <Txt weight="semibold" size={15}>
                    {name}
                  </Txt>
                  <Txt size={12} color={colors.mutedForeground} style={{ marginTop: 2 }}>
                    {sub}
                  </Txt>
                </View>
                <Badge label={tStatus(status)} tone={statusTone(status)} />
              </Card>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingBottom: 36,
    paddingHorizontal: 24,
    alignItems: "center",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  backRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 2,
    marginBottom: 12,
    alignSelf: "flex-start",
  },
});
