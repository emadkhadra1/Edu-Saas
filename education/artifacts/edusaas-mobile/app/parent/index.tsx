import { Feather } from "@expo/vector-icons";
import {
  useGetStudents,
  useGetTeachers,
  useGetParents,
  useGetParentChildren,
  useGetParentChildProgress,
  useListParentNotifications,
  getGetParentChildrenQueryKey,
  getGetParentChildProgressQueryKey,
  getListParentNotificationsQueryKey,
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
  EmptyState,
  LoadingState,
  ProgressBar,
  SectionHeader,
  StatCard,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { type Role, useSession } from "@/context/SessionContext";
import { tStatus, statusTone, formatDate } from "@/lib/format";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";

export default function ParentHomeOrLogin() {
  const { session, ready } = useSession();

  if (!ready) return <LoadingState />;
  if (session?.role === "parent") return <ParentHome />;
  if (session?.role === "teacher") return <Redirect href="/teacher" />;
  if (session?.role === "student") return <Redirect href="/student" />;
  return <LoginScreen />;
}

function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { login } = useSession();
  const [role, setRole] = useState<Role | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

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
          <Txt weight="bold" size={20} style={{ marginBottom: 4 }}>اختار نوع حسابك</Txt>
          <Txt size={14} color={colors.mutedForeground} style={{ marginBottom: 20 }}>
            هندخّلك على لوحة التحكم المناسبة ليك
          </Txt>
          <RoleCard icon="user" title="طالب" subtitle="تابع دروسك واختباراتك وتقدّمك" tint={colors.primary} onPress={() => { Haptics.selectionAsync(); setRole("student"); }} />
          <RoleCard icon="briefcase" title="مدرّس" subtitle="إدارة طلابك ومحتواك وأرباحك" tint={colors.secondary} onPress={() => { Haptics.selectionAsync(); setRole("teacher"); }} />
          <RoleCard icon="users" title="ولي الأمر" subtitle="تابع أداء ابنك وحضوره ودرجاته" tint="#8B5CF6" onPress={() => { Haptics.selectionAsync(); setRole("parent"); }} />
        </View>
      ) : (
        <AccountPicker
          role={role}
          onBack={() => setRole(null)}
          onPick={async (userId, name, extra) => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await login({ role, userId, name, childrenIds: extra?.childrenIds, selectedChildId: extra?.childrenIds?.[0] ?? null });
            if (role === "teacher") router.replace("/teacher");
            else if (role === "parent") router.replace("/parent");
            else router.replace("/student");
          }}
        />
      )}
    </View>
  );
}

function RoleCard({ icon, title, subtitle, tint, onPress }: { icon: keyof typeof Feather.glyphMap; title: string; subtitle: string; tint: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Card onPress={onPress} style={{ marginBottom: 14, flexDirection: "row-reverse", alignItems: "center", gap: 14 }}>
      <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: tint + "1F", alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={24} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt weight="bold" size={17}>{title}</Txt>
        <Txt size={13} color={colors.mutedForeground} style={{ marginTop: 2 }}>{subtitle}</Txt>
      </View>
      <Feather name="chevron-left" size={22} color={colors.mutedForeground} />
    </Card>
  );
}

function AccountPicker({ role, onBack, onPick }: { role: Role; onBack: () => void; onPick: (userId: string, name: string, extra?: { childrenIds?: string[] }) => void }) {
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
        <Txt color={colors.primary} weight="semibold" size={14}>رجوع</Txt>
      </Pressable>
      <Txt weight="bold" size={20} style={{ marginBottom: 4 }}>
        {isTeacher ? "اختار حساب المدرّس" : isParent ? "اختار حساب ولي الأمر" : "اختار حساب الطالب"}
      </Txt>
      <Txt size={14} color={colors.mutedForeground} style={{ marginBottom: 16 }}>حسابات تجريبية للمعاينة</Txt>
      {isLoading ? <LoadingState /> : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          {list.map((p) => {
            if (isParent) {
              const parent = p as { id: string; nameAr: string; childrenIds: string[]; city: string };
              return (
                <Card key={parent.id} onPress={() => onPick(parent.id, parent.nameAr, { childrenIds: parent.childrenIds })} style={{ marginBottom: 10, flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                  <Avatar name={parent.nameAr} size={44} tone="primary" />
                  <View style={{ flex: 1 }}>
                    <Txt weight="semibold" size={15}>{parent.nameAr}</Txt>
                    <Txt size={12} color={colors.mutedForeground} style={{ marginTop: 2 }}>{parent.childrenIds.length} {parent.childrenIds.length === 1 ? "ابن" : "أبناء"} • {parent.city}</Txt>
                  </View>
                  <Badge label={`${parent.childrenIds.length} أبناء`} tone="info" />
                </Card>
              );
            }
            const name = (p as { nameAr: string }).nameAr;
            const sub = isTeacher ? (p as { subjectAr?: string; subject: string }).subjectAr ?? (p as { subject: string }).subject : (p as { gradeAr?: string; grade: string }).gradeAr ?? (p as { grade: string }).grade;
            const status = (p as { status: string }).status;
            return (
              <Card key={(p as { id: string }).id} onPress={() => onPick((p as { id: string }).id, name)} style={{ marginBottom: 10, flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                <Avatar name={name} size={44} tone={isTeacher ? "secondary" : "primary"} />
                <View style={{ flex: 1 }}>
                  <Txt weight="semibold" size={15}>{name}</Txt>
                  <Txt size={12} color={colors.mutedForeground} style={{ marginTop: 2 }}>{sub}</Txt>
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

function ParentHome() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const parentId = session?.userId ?? "";
  const selectedChildId = session?.selectedChildId ?? "";
  const enabled = !!parentId && !!selectedChildId;

  const { data: children = [], isLoading: childrenLoading } = useGetParentChildren(parentId, {
    query: { enabled: !!parentId, queryKey: getGetParentChildrenQueryKey(parentId) },
  });

  const progress = useGetParentChildProgress(parentId, selectedChildId, {
    query: { enabled, queryKey: getGetParentChildProgressQueryKey(parentId, selectedChildId) },
  });

  const notifs = useListParentNotifications(parentId, {
    query: { enabled: !!parentId, queryKey: getListParentNotificationsQueryKey(parentId) },
  });

  const selectedChild = children.find((c) => c.id === selectedChildId) ?? children[0];
  const unread = notifs.data?.filter((n) => !n.read).length ?? 0;
  const isLoading = childrenLoading || progress.isLoading;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.appHeader, { paddingTop: Platform.OS === "web" ? 24 : 56, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View>
          <Txt weight="bold" size={20}>{`أهلاً، ${session?.name ?? ""}`}</Txt>
          <Txt size={13} color={colors.mutedForeground}>متابع أداء ابنك</Txt>
        </View>
        <Pressable onPress={() => router.push("/parent/notifications")} style={styles.notifBtn}>
          <Feather name="bell" size={22} color={colors.foreground} />
          {unread > 0 && <View style={[styles.badge, { backgroundColor: "#8B5CF6" }]}><Txt size={9} color="#fff" weight="bold">{unread}</Txt></View>}
        </Pressable>
      </View>

      {isLoading ? <LoadingState /> : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ChildSwitcher />

          {selectedChild && (
            <>
              <LinearGradient colors={["#7C3AED", "#4C1D95"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
                <View style={styles.heroTop}>
                  <View>
                    <Txt size={13} color="rgba(255,255,255,0.85)">متوسط درجات {selectedChild.name}</Txt>
                    <Txt weight="bold" size={34} color="#fff">{Math.round(selectedChild.avgScore)}%</Txt>
                  </View>
                  <View style={styles.attendanceBadge}>
                    <Feather name="calendar" size={14} color="#fff" />
                    <Txt weight="bold" size={14} color="#fff">{selectedChild.attendanceRate}%</Txt>
                  </View>
                </View>
                <Txt size={13} color="rgba(255,255,255,0.75)" style={{ marginTop: 4 }}>{selectedChild.grade}</Txt>
              </LinearGradient>

              {progress.data && (
                <>
                  <View style={{ flexDirection: "row-reverse", gap: 12, marginTop: 14 }}>
                    <StatCard icon="check-circle" label="امتحانات مكتملة" value={`${progress.data.examsCompleted}`} tint="#8B5CF6" />
                    <StatCard icon="zap" label="أيام متواصلة" value={`${progress.data.streak}`} tint={colors.warning} />
                  </View>

                  <Card style={{ marginTop: 14, gap: 10 }}>
                    <View style={{ flexDirection: "row-reverse", justifyContent: "space-between" }}>
                      <Txt weight="bold" size={14}>تقدم الدروس</Txt>
                      <Txt weight="bold" size={14} color="#8B5CF6">
                        {progress.data.totalLessons ? Math.round((progress.data.completedLessons / progress.data.totalLessons) * 100) : 0}%
                      </Txt>
                    </View>
                    <ProgressBar value={progress.data.totalLessons ? (progress.data.completedLessons / progress.data.totalLessons) * 100 : 0} color="#8B5CF6" height={8} />
                    <Txt size={12} color={colors.mutedForeground}>أكمل {progress.data.completedLessons} من {progress.data.totalLessons} درس</Txt>
                  </Card>
                </>
              )}

              <View style={{ marginTop: 16 }}>
                <SectionHeader title="اختصارات سريعة" />
              </View>
              <View style={styles.quickGrid}>
                {QUICK.map((q) => (
                  <Pressable key={q.route} onPress={() => router.push(q.route as never)} style={({ pressed }) => [styles.quickItem, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius, opacity: pressed ? 0.7 : 1 }]}>
                    <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: q.tint + "1F", alignItems: "center", justifyContent: "center" }}>
                      <Feather name={q.icon} size={20} color={q.tint} />
                    </View>
                    <Txt size={12} weight="semibold">{q.label}</Txt>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {progress.data && progress.data.recentActivity.length > 0 && (
            <>
              <View style={{ marginTop: 8 }}>
                <SectionHeader title="آخر نشاط الابن" />
              </View>
              <View style={{ gap: 10 }}>
                {progress.data.recentActivity.slice(0, 3).map((a, i) => (
                  <Card key={i} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                    <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" }}>
                      <Feather name={a.type === "exam" ? "edit-3" : "play-circle"} size={17} color="#8B5CF6" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt weight="semibold" size={13} numberOfLines={1}>{a.title}</Txt>
                      <Txt size={11} color={colors.mutedForeground}>{formatDate(a.date)}</Txt>
                    </View>
                    {a.score > 0 && <Txt weight="bold" size={14} color="#8B5CF6">{Math.round(a.score)}%</Txt>}
                  </Card>
                ))}
              </View>
            </>
          )}

          {children.length > 1 && (
            <>
              <View style={{ marginTop: 16 }}>
                <SectionHeader title="ملخص الأبناء" />
              </View>
              <View style={{ gap: 10 }}>
                {children.map((child) => (
                  <Card key={child.id} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
                    <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: "#8B5CF61F", alignItems: "center", justifyContent: "center" }}>
                      <Txt weight="bold" size={18} color="#8B5CF6">{child.name.charAt(0)}</Txt>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt weight="semibold" size={14}>{child.name}</Txt>
                      <Txt size={12} color={colors.mutedForeground}>{child.grade}</Txt>
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 2 }}>
                      <Txt weight="bold" size={13} color="#10B981">{child.avgScore}%</Txt>
                      <Txt size={11} color={colors.mutedForeground}>حضور {child.attendanceRate}%</Txt>
                    </View>
                  </Card>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const QUICK: { icon: keyof typeof Feather.glyphMap; label: string; route: string; tint: string }[] = [
  { icon: "calendar", label: "الحضور", route: "/parent/attendance", tint: "#3B82F6" },
  { icon: "award", label: "الدرجات", route: "/parent/grades", tint: "#8B5CF6" },
  { icon: "credit-card", label: "المدفوعات", route: "/parent/payments", tint: "#10B981" },
  { icon: "bell", label: "الإشعارات", route: "/parent/notifications", tint: "#F59E0B" },
];

const styles = StyleSheet.create({
  hero: { paddingBottom: 36, paddingHorizontal: 24, alignItems: "center", borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  logoBadge: { width: 64, height: 64, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", marginBottom: 14 },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 24 },
  backRow: { flexDirection: "row-reverse", alignItems: "center", gap: 2, marginBottom: 12, alignSelf: "flex-start" },
  appHeader: { paddingHorizontal: 20, paddingBottom: 16, flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-end", borderBottomWidth: StyleSheet.hairlineWidth },
  notifBtn: { position: "relative", padding: 4 },
  badge: { position: "absolute", top: 0, right: 0, minWidth: 16, height: 16, borderRadius: 8, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 110 : 96, gap: 8 },
  heroCard: { borderRadius: 20, padding: 20 },
  heroTop: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-start" },
  attendanceBadge: { flexDirection: "row-reverse", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.18)", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  quickGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 12 },
  quickItem: { width: "47%", flexGrow: 1, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 10, alignItems: "flex-end" },
});
