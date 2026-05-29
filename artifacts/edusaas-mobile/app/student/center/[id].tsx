import { Feather } from "@expo/vector-icons";
import {
  useGetCenterPublicSite,
  type Teacher,
  type Group,
} from "@workspace/api-client-react";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeader,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { formatEGP } from "@/lib/format";

export default function CenterDetail() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const centerId = id ?? "";

  const site = useGetCenterPublicSite(centerId);

  if (site.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <AppHeader title="المركز" onBack={() => router.back()} />
        <LoadingState />
      </View>
    );
  }

  if (site.isError || !site.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <AppHeader title="المركز" onBack={() => router.back()} />
        <ErrorState onRetry={() => site.refetch()} />
      </View>
    );
  }

  const { center, teachers, groups } = site.data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title={center.nameAr || center.name}
        subtitle={center.cityAr || center.city}
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Center hero */}
        <Card style={{ gap: 14, marginBottom: 16 }}>
          <View style={{ flexDirection: "row-reverse", gap: 14 }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                backgroundColor: colors.secondary + "1A",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather name="home" size={28} color={colors.secondary} />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Txt weight="bold" size={18} numberOfLines={2}>
                {center.nameAr || center.name}
              </Txt>
              <View style={styles.meta}>
                <Feather name="map-pin" size={13} color={colors.mutedForeground} />
                <Txt size={12} color={colors.mutedForeground}>
                  {center.cityAr || center.city}
                </Txt>
              </View>
            </View>
          </View>
          <View style={styles.statsRow}>
            <CenterStat icon="users" label="مدرّس" value={center.teachersCount} />
            <CenterStat icon="user" label="طالب" value={center.studentsCount} />
            <CenterStat icon="git-branch" label="فرع" value={center.branchesCount} />
          </View>
          {center.description ? (
            <Txt size={13} color={colors.mutedForeground} style={{ lineHeight: 21 }}>
              {center.description}
            </Txt>
          ) : null}
        </Card>

        {/* Teachers */}
        <SectionHeader title="مدرّسو المركز" />
        {teachers.length === 0 ? (
          <EmptyState icon="users" title="لا يوجد مدرّسون" />
        ) : (
          teachers.map((t: Teacher) => (
            <Card
              key={t.id}
              style={{
                flexDirection: "row-reverse",
                alignItems: "center",
                gap: 12,
                marginBottom: 10,
              }}
              onPress={() => router.push(`/student/teacher/${t.id}` as never)}
            >
              <Avatar name={t.nameAr || t.name} size={48} />
              <View style={{ flex: 1, gap: 4 }}>
                <Txt weight="semibold" size={14} numberOfLines={1}>
                  {t.nameAr || t.name}
                </Txt>
                <View style={styles.metaWrap}>
                  <Badge label={t.subjectAr || t.subject} tone="info" />
                  <View style={styles.meta}>
                    <Feather name="star" size={12} color={colors.warning} />
                    <Txt size={12} color={colors.mutedForeground}>
                      {t.rating}
                    </Txt>
                  </View>
                </View>
              </View>
              <Feather name="chevron-left" size={20} color={colors.mutedForeground} />
            </Card>
          ))
        )}

        {/* Groups */}
        {groups.length > 0 ? (
          <>
            <View style={{ height: 8 }} />
            <SectionHeader title="الكورسات المتاحة" />
            {groups.map((g: Group) => (
              <Card
                key={g.id}
                style={{ gap: 8, marginBottom: 10 }}
                onPress={() => router.push(`/student/teacher/${g.teacherId}` as never)}
              >
                <Txt weight="semibold" size={14} numberOfLines={2}>
                  {g.nameAr || g.name}
                </Txt>
                <View style={styles.metaWrap}>
                  <Feather name="user" size={13} color={colors.mutedForeground} />
                  <Txt size={12} color={colors.mutedForeground}>
                    {g.teacherName}
                  </Txt>
                  <Badge label={g.subject} tone="neutral" />
                </View>
                <View style={styles.priceRow}>
                  <Txt weight="bold" size={16} color={colors.primary}>
                    {formatEGP(g.price)}
                  </Txt>
                  <View style={styles.meta}>
                    <Txt size={12} color={colors.primary} weight="semibold">
                      اشترك
                    </Txt>
                    <Feather name="chevron-left" size={16} color={colors.primary} />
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

function CenterStat({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: number;
}) {
  const colors = useColors();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        gap: 4,
        backgroundColor: colors.muted,
        borderRadius: 12,
        paddingVertical: 12,
      }}
    >
      <Feather name={icon} size={16} color={colors.secondary} />
      <Txt weight="bold" size={16}>
        {value}
      </Txt>
      <Txt size={11} color={colors.mutedForeground}>
        {label}
      </Txt>
    </View>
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
    gap: 10,
  },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  statsRow: { flexDirection: "row-reverse", gap: 10 },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
