import { Feather } from "@expo/vector-icons";
import {
  useCreateEnrollment,
  useGetEnrollments,
  useGetTeacherPublicSite,
  getGetEnrollmentsQueryKey,
  getGetGroupsQueryKey,
  type Group,
  type Lesson,
  type Exam,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Image, Platform, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  SectionHeader,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatEGP, tLessonType } from "@/lib/format";

export default function TeacherDetail() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const teacherId = id ?? "";
  const { session } = useSession();
  const studentId = session?.userId ?? "";
  const queryClient = useQueryClient();

  const site = useGetTeacherPublicSite(teacherId);
  const enrollments = useGetEnrollments({ studentId });
  const createEnrollment = useCreateEnrollment();
  const [busyId, setBusyId] = useState<string | null>(null);

  const enrolledGroupIds = useMemo(
    () => new Set((enrollments.data ?? []).map((e) => e.groupId)),
    [enrollments.data],
  );

  async function subscribe(groupId: string) {
    setBusyId(groupId);
    try {
      await createEnrollment.mutateAsync({ data: { studentId, groupId } });
      queryClient.invalidateQueries({
        queryKey: getGetEnrollmentsQueryKey({ studentId }),
      });
      queryClient.invalidateQueries({
        queryKey: getGetGroupsQueryKey({ availableForStudentId: studentId }),
      });
      queryClient.invalidateQueries();
    } finally {
      setBusyId(null);
    }
  }

  if (site.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <AppHeader title="المدرّس" onBack={() => router.back()} />
        <LoadingState />
      </View>
    );
  }

  if (site.isError || !site.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <AppHeader title="المدرّس" onBack={() => router.back()} />
        <ErrorState onRetry={() => site.refetch()} />
      </View>
    );
  }

  const { teacher, center, groups, lessons, exams } = site.data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title={teacher.nameAr || teacher.name}
        subtitle={teacher.subjectAr || teacher.subject}
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile hero */}
        <Card style={{ gap: 14, marginBottom: 16 }}>
          <View style={{ flexDirection: "row-reverse", gap: 14 }}>
            <Avatar name={teacher.nameAr || teacher.name} size={64} />
            <View style={{ flex: 1, gap: 6 }}>
              <Txt weight="bold" size={18} numberOfLines={2}>
                {teacher.nameAr || teacher.name}
              </Txt>
              <Badge label={teacher.subjectAr || teacher.subject} tone="info" />
              <View style={styles.metaWrap}>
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
          </View>
          {center ? (
            <Card
              style={{
                flexDirection: "row-reverse",
                alignItems: "center",
                gap: 10,
                backgroundColor: colors.muted,
                padding: 12,
              }}
              onPress={() => router.push(`/student/center/${center.id}` as never)}
            >
              <Feather name="home" size={16} color={colors.secondary} />
              <Txt size={13} weight="semibold" style={{ flex: 1 }}>
                {center.nameAr || center.name}
              </Txt>
              <Feather name="chevron-left" size={18} color={colors.mutedForeground} />
            </Card>
          ) : null}
          {teacher.bioAr || teacher.bio ? (
            <Txt size={13} color={colors.mutedForeground} style={{ lineHeight: 21 }}>
              {teacher.bioAr || teacher.bio}
            </Txt>
          ) : null}
        </Card>

        {/* Courses */}
        <SectionHeader title="الكورسات المتاحة" />
        {groups.length === 0 ? (
          <EmptyState
            icon="book-open"
            title="لا توجد كورسات متاحة"
            subtitle="المدرّس لسه ما أضافش كورسات للاشتراك"
          />
        ) : (
          groups.map((g: Group) => (
            <CourseCard
              key={g.id}
              group={g}
              enrolled={enrolledGroupIds.has(g.id)}
              busy={busyId === g.id}
              onSubscribe={() => subscribe(g.id)}
            />
          ))
        )}

        {/* Lessons preview */}
        {lessons.length > 0 ? (
          <>
            <View style={{ height: 8 }} />
            <SectionHeader title="نماذج من الدروس" />
            {lessons.slice(0, 4).map((l: Lesson) => (
              <Card
                key={l.id}
                style={{ flexDirection: "row-reverse", gap: 12, marginBottom: 10 }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: colors.primary + "1A",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Feather name="play-circle" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Txt weight="semibold" size={14} numberOfLines={2}>
                    {l.titleAr || l.title}
                  </Txt>
                  <View style={styles.metaWrap}>
                    <Badge label={tLessonType(l.type)} tone="neutral" />
                    {l.duration ? (
                      <View style={styles.meta}>
                        <Feather name="clock" size={12} color={colors.mutedForeground} />
                        <Txt size={12} color={colors.mutedForeground}>
                          {l.duration} دقيقة
                        </Txt>
                      </View>
                    ) : null}
                  </View>
                </View>
              </Card>
            ))}
          </>
        ) : null}

        {/* Exams preview */}
        {exams.length > 0 ? (
          <>
            <View style={{ height: 8 }} />
            <SectionHeader title="نماذج الامتحانات" />
            {exams.slice(0, 4).map((e: Exam) => (
              <Card
                key={e.id}
                style={{ flexDirection: "row-reverse", gap: 12, marginBottom: 10 }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: colors.secondary + "1A",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Feather name="file-text" size={20} color={colors.secondary} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Txt weight="semibold" size={14} numberOfLines={2}>
                    {e.titleAr || e.title}
                  </Txt>
                  <View style={styles.metaWrap}>
                    <Txt size={12} color={colors.mutedForeground}>
                      {e.questionsCount} سؤال
                    </Txt>
                    <Txt size={12} color={colors.mutedForeground}>
                      {e.duration} دقيقة
                    </Txt>
                    <Txt size={12} color={colors.mutedForeground}>
                      {e.totalMarks} درجة
                    </Txt>
                  </View>
                </View>
              </Card>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

function CourseCard({
  group,
  enrolled,
  busy,
  onSubscribe,
}: {
  group: Group;
  enrolled: boolean;
  busy: boolean;
  onSubscribe: () => void;
}) {
  const colors = useColors();
  return (
    <Card style={{ gap: 12, marginBottom: 12 }}>
      {group.thumbnail ? (
        <Image
          source={{ uri: group.thumbnail }}
          style={{ width: "100%", height: 130, borderRadius: 12 }}
          resizeMode="cover"
        />
      ) : null}
      <View style={{ gap: 6 }}>
        <Txt weight="bold" size={15} numberOfLines={2}>
          {group.nameAr || group.name}
        </Txt>
        <View style={styles.metaWrap}>
          <Badge label={group.subject} tone="info" />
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
      <View style={styles.metaWrap}>
        <View style={styles.meta}>
          <Feather name="users" size={13} color={colors.mutedForeground} />
          <Txt size={12} color={colors.mutedForeground}>
            {group.studentsCount} طالب
          </Txt>
        </View>
        {group.schedule ? (
          <View style={styles.meta}>
            <Feather name="calendar" size={13} color={colors.mutedForeground} />
            <Txt size={12} color={colors.mutedForeground}>
              {group.schedule}
            </Txt>
          </View>
        ) : null}
      </View>
      <View style={styles.priceRow}>
        <Txt weight="bold" size={17} color={colors.primary}>
          {formatEGP(group.price)}
        </Txt>
      </View>
      {enrolled ? (
        <View style={styles.enrolledRow}>
          <Feather name="check-circle" size={18} color={colors.success} />
          <Txt weight="semibold" size={14} color={colors.success}>
            مشترك بالفعل
          </Txt>
        </View>
      ) : (
        <PrimaryButton
          label={busy ? "جاري الاشتراك..." : "اشترك دلوقتي"}
          icon="plus-circle"
          loading={busy}
          onPress={onSubscribe}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === "web" ? 110 : 96,
  },
  metaWrap: {
    flexDirection: "row-reverse",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  enrolledRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
  },
});
