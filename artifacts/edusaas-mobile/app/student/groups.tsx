import { Feather } from "@expo/vector-icons";
import {
  useCreateEnrollment,
  useDeleteEnrollment,
  useGetEnrollments,
  useGetGroups,
  getGetEnrollmentsQueryKey,
  getGetGroupsQueryKey,
  type Group,
  type Enrollment,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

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
import { formatEGP } from "@/lib/format";

type Tab = "mine" | "discover";

export default function StudentGroups() {
  const colors = useColors();
  const { session } = useSession();
  const studentId = session?.userId ?? "";
  const [tab, setTab] = useState<Tab>("mine");
  const queryClient = useQueryClient();

  const enrollments = useGetEnrollments({ studentId });
  const available = useGetGroups({ availableForStudentId: studentId });

  const createEnrollment = useCreateEnrollment();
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

  async function subscribe(groupId: string) {
    setBusyId(groupId);
    try {
      await createEnrollment.mutateAsync({ data: { studentId, groupId } });
      invalidate();
      setTab("mine");
    } finally {
      setBusyId(null);
    }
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

  const isLoading = tab === "mine" ? enrollments.isLoading : available.isLoading;
  const isError = tab === "mine" ? enrollments.isError : available.isError;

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

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState
          onRetry={() =>
            tab === "mine" ? enrollments.refetch() : available.refetch()
          }
        />
      ) : tab === "mine" ? (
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
      ) : (
        <FlatList
          data={available.data ?? []}
          keyExtractor={(item) => item.id}
          scrollEnabled={(available.data?.length ?? 0) > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="check-circle"
              title="اشتركت في كل المجموعات المتاحة"
              subtitle="مفيش مجموعات جديدة دلوقتي"
            />
          }
          renderItem={({ item }) => (
            <GroupCard
              group={item}
              busy={busyId === item.id}
              onSubscribe={() => subscribe(item.id)}
            />
          )}
        />
      )}
    </View>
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

function GroupCard({
  group,
  busy,
  onSubscribe,
}: {
  group: Group;
  busy: boolean;
  onSubscribe: () => void;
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
            backgroundColor: colors.secondary + "1A",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="book-open" size={22} color={colors.secondary} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt weight="bold" size={15} numberOfLines={2}>
            {group.nameAr}
          </Txt>
          <View style={styles.metaRow}>
            <Feather name="user" size={13} color={colors.mutedForeground} />
            <Txt size={12} color={colors.mutedForeground}>
              {group.teacherName}
            </Txt>
          </View>
          <View style={styles.metaRow}>
            <Badge label={group.subject} tone="info" />
            <View style={styles.meta}>
              <Feather name="users" size={13} color={colors.mutedForeground} />
              <Txt size={12} color={colors.mutedForeground}>
                {group.studentsCount} طالب
              </Txt>
            </View>
          </View>
          {group.gradeAr ? (
            <Txt size={12} color={colors.mutedForeground}>
              {group.gradeAr}
            </Txt>
          ) : null}
        </View>
      </View>
      {group.description ? (
        <Txt size={13} color={colors.mutedForeground} numberOfLines={2}>
          {group.description}
        </Txt>
      ) : null}
      <View style={styles.priceRow}>
        <Txt weight="bold" size={17} color={colors.primary}>
          {formatEGP(group.price)}
        </Txt>
        {group.schedule ? (
          <View style={styles.meta}>
            <Feather name="calendar" size={13} color={colors.mutedForeground} />
            <Txt size={12} color={colors.mutedForeground}>
              {group.schedule}
            </Txt>
          </View>
        ) : null}
      </View>
      <PrimaryButton
        label={busy ? "جاري الاشتراك..." : "اشترك دلوقتي"}
        icon="plus-circle"
        loading={busy}
        onPress={onSubscribe}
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
  list: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "web" ? 110 : 96,
  },
  metaRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
