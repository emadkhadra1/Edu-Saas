import { Feather } from "@expo/vector-icons";
import {
  useDeleteEnrollment,
  useGetCenters,
  useGetEnrollments,
  useGetTeachers,
  getGetEnrollmentsQueryKey,
  getGetGroupsQueryKey,
  type Center,
  type Enrollment,
  type Teacher,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Avatar,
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

type Tab = "mine" | "discover";
type DiscoverKind = "teachers" | "centers";

export default function StudentGroups() {
  const colors = useColors();
  const { session } = useSession();
  const studentId = session?.userId ?? "";
  const [tab, setTab] = useState<Tab>("mine");
  const queryClient = useQueryClient();

  const enrollments = useGetEnrollments({ studentId });
  const deleteEnrollment = useDeleteEnrollment();

  const [busyId, setBusyId] = useState<string | null>(null);

  function invalidate() {
    queryClient.invalidateQueries({
      queryKey: getGetEnrollmentsQueryKey({ studentId }),
    });
    queryClient.invalidateQueries({
      queryKey: getGetGroupsQueryKey({ availableForStudentId: studentId }),
    });
    // Refresh content screens scoped to the student's enrolled groups.
    queryClient.invalidateQueries();
  }

  async function unsubscribe(enrollmentId: string) {
    setBusyId(enrollmentId);
    try {
      await deleteEnrollment.mutateAsync({ id: enrollmentId });
      invalidate();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="مجموعاتي" subtitle="اشترك مع أكتر من مدرّس في نفس المكان" />

      <View style={styles.tabRow}>
        {(
          [
            { key: "mine", label: "مجموعاتي" },
            { key: "discover", label: "اكتشف" },
          ] as { key: Tab; label: string }[]
        ).map((t) => {
          const active = tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[
                styles.tab,
                {
                  backgroundColor: active ? colors.primary : colors.card,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Txt
                size={14}
                weight="semibold"
                color={active ? "#fff" : colors.mutedForeground}
              >
                {t.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      {tab === "mine" ? (
        enrollments.isLoading ? (
          <LoadingState />
        ) : enrollments.isError ? (
          <ErrorState onRetry={() => enrollments.refetch()} />
        ) : (
          <FlatList
            data={enrollments.data ?? []}
            keyExtractor={(item) => item.id}
            scrollEnabled={(enrollments.data?.length ?? 0) > 0}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <EmptyState
                icon="users"
                title="لسه مش مشترك في أي مجموعة"
                subtitle="روح لتبويب اكتشف واشترك مع مدرسينك"
              />
            }
            renderItem={({ item }) => (
              <EnrollmentCard
                enrollment={item}
                busy={busyId === item.id}
                onUnsubscribe={() => unsubscribe(item.id)}
              />
            )}
          />
        )
      ) : (
        <DiscoverBrowse />
      )}
    </View>
  );
}

function DiscoverBrowse() {
  const colors = useColors();
  const router = useRouter();
  const [kind, setKind] = useState<DiscoverKind>("teachers");
  const [query, setQuery] = useState("");

  const teachers = useGetTeachers();
  const centers = useGetCenters();

  const q = query.trim().toLowerCase();

  const filteredTeachers = useMemo(() => {
    return (teachers.data ?? []).filter((t) => {
      if (!q) return true;
      return [t.name, t.nameAr, t.subject, t.subjectAr, t.city]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q));
    });
  }, [teachers.data, q]);

  const filteredCenters = useMemo(() => {
    return (centers.data ?? []).filter((c) => {
      if (!q) return true;
      return [c.name, c.nameAr, c.city, c.cityAr]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q));
    });
  }, [centers.data, q]);

  const isLoading = kind === "teachers" ? teachers.isLoading : centers.isLoading;
  const isError = kind === "teachers" ? teachers.isError : centers.isError;

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Feather name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="ابحث بالمادة أو الاسم أو المدينة..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
            textAlign="right"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Feather name="x" size={18} color={colors.mutedForeground} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.kindRow}>
          {(
            [
              { key: "teachers", label: "المعلمون", icon: "user" },
              { key: "centers", label: "المراكز", icon: "home" },
            ] as { key: DiscoverKind; label: string; icon: keyof typeof Feather.glyphMap }[]
          ).map((k) => {
            const active = kind === k.key;
            return (
              <Pressable
                key={k.key}
                onPress={() => setKind(k.key)}
                style={[
                  styles.kindChip,
                  {
                    backgroundColor: active ? colors.accent : "transparent",
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Feather
                  name={k.icon}
                  size={14}
                  color={active ? colors.primary : colors.mutedForeground}
                />
                <Txt
                  size={13}
                  weight="semibold"
                  color={active ? colors.primary : colors.mutedForeground}
                >
                  {k.label}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      </View>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState
          onRetry={() =>
            kind === "teachers" ? teachers.refetch() : centers.refetch()
          }
        />
      ) : kind === "teachers" ? (
        <FlatList
          data={filteredTeachers}
          keyExtractor={(item) => item.id}
          scrollEnabled={filteredTeachers.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="search"
              title="مفيش مدرّسين مطابقين"
              subtitle="جرّب كلمة بحث تانية"
            />
          }
          renderItem={({ item }) => (
            <TeacherCard
              teacher={item}
              onPress={() => router.push(`/student/teacher/${item.id}` as never)}
            />
          )}
        />
      ) : (
        <FlatList
          data={filteredCenters}
          keyExtractor={(item) => item.id}
          scrollEnabled={filteredCenters.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="search"
              title="مفيش مراكز مطابقة"
              subtitle="جرّب كلمة بحث تانية"
            />
          }
          renderItem={({ item }) => (
            <CenterCard
              center={item}
              onPress={() => router.push(`/student/center/${item.id}` as never)}
            />
          )}
        />
      )}
    </View>
  );
}

function TeacherCard({
  teacher,
  onPress,
}: {
  teacher: Teacher;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Card
      style={{ flexDirection: "row-reverse", gap: 12, marginBottom: 12, alignItems: "center" }}
      onPress={onPress}
    >
      <Avatar name={teacher.nameAr || teacher.name} size={52} />
      <View style={{ flex: 1, gap: 4 }}>
        <Txt weight="bold" size={15} numberOfLines={1}>
          {teacher.nameAr || teacher.name}
        </Txt>
        <View style={styles.metaRow}>
          <Badge label={teacher.subjectAr || teacher.subject} tone="info" />
        </View>
        <View style={styles.metaRow}>
          <View style={styles.meta}>
            <Feather name="star" size={13} color={colors.warning} />
            <Txt size={12} color={colors.mutedForeground}>
              {teacher.rating}
            </Txt>
          </View>
          <View style={styles.meta}>
            <Feather name="users" size={13} color={colors.mutedForeground} />
            <Txt size={12} color={colors.mutedForeground}>
              {teacher.studentsCount} طالب
            </Txt>
          </View>
          <View style={styles.meta}>
            <Feather name="map-pin" size={13} color={colors.mutedForeground} />
            <Txt size={12} color={colors.mutedForeground}>
              {teacher.city || "أونلاين"}
            </Txt>
          </View>
        </View>
      </View>
      <Feather name="chevron-left" size={20} color={colors.mutedForeground} />
    </Card>
  );
}

function CenterCard({
  center,
  onPress,
}: {
  center: Center;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Card
      style={{ flexDirection: "row-reverse", gap: 12, marginBottom: 12, alignItems: "center" }}
      onPress={onPress}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          backgroundColor: colors.secondary + "1A",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name="home" size={24} color={colors.secondary} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Txt weight="bold" size={15} numberOfLines={1}>
          {center.nameAr || center.name}
        </Txt>
        <View style={styles.meta}>
          <Feather name="map-pin" size={13} color={colors.mutedForeground} />
          <Txt size={12} color={colors.mutedForeground}>
            {center.cityAr || center.city}
          </Txt>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.meta}>
            <Feather name="user" size={13} color={colors.mutedForeground} />
            <Txt size={12} color={colors.mutedForeground}>
              {center.teachersCount} مدرّس
            </Txt>
          </View>
          <View style={styles.meta}>
            <Feather name="users" size={13} color={colors.mutedForeground} />
            <Txt size={12} color={colors.mutedForeground}>
              {center.studentsCount} طالب
            </Txt>
          </View>
        </View>
      </View>
      <Feather name="chevron-left" size={20} color={colors.mutedForeground} />
    </Card>
  );
}

function EnrollmentCard({
  enrollment,
  busy,
  onUnsubscribe,
}: {
  enrollment: Enrollment;
  busy: boolean;
  onUnsubscribe: () => void;
}) {
  const colors = useColors();
  return (
    <Card style={{ gap: 12, marginBottom: 12 }}>
      <View style={{ flexDirection: "row-reverse", gap: 12 }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            backgroundColor: colors.primary + "1A",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="book-open" size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt weight="bold" size={15} numberOfLines={2}>
            {enrollment.groupName}
          </Txt>
          <View style={styles.metaRow}>
            <Feather name="user" size={13} color={colors.mutedForeground} />
            <Txt size={12} color={colors.mutedForeground}>
              {enrollment.teacherName}
            </Txt>
          </View>
          {enrollment.subject ? (
            <Badge label={enrollment.subject} tone="info" />
          ) : null}
        </View>
      </View>
      <PrimaryButton
        label={busy ? "جاري الإلغاء..." : "إلغاء الاشتراك"}
        icon="x-circle"
        variant="outline"
        loading={busy}
        onPress={onUnsubscribe}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  tabRow: {
    flexDirection: "row-reverse",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  searchWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  searchBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    height: 48,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    height: "100%",
    paddingVertical: 0,
  },
  kindRow: { flexDirection: "row-reverse", gap: 8 },
  kindChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "web" ? 110 : 96,
  },
  metaRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
});
