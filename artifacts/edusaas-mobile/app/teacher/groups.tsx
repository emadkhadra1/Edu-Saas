import { Feather } from "@expo/vector-icons";
import {
  useCreateGroup,
  useGetGroups,
  getGetGroupsQueryKey,
  type Group,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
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

export default function TeacherGroups() {
  const colors = useColors();
  const { session } = useSession();
  const teacherId = session?.userId ?? "";
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch } = useGetGroups({ teacherId });
  const createGroup = useCreateGroup();

  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [price, setPrice] = useState("");
  const [schedule, setSchedule] = useState("");
  const [description, setDescription] = useState("");

  const groups = data ?? [];
  const totalStudents = groups.reduce((s, g) => s + (g.studentsCount ?? 0), 0);
  const canSave = name.trim() && subject.trim() && grade.trim();

  function reset() {
    setName("");
    setSubject("");
    setGrade("");
    setPrice("");
    setSchedule("");
    setDescription("");
  }

  async function save() {
    await createGroup.mutateAsync({
      data: {
        name: name.trim(),
        nameAr: name.trim(),
        teacherId,
        subject: subject.trim(),
        grade: grade.trim(),
        price: Number(price) || 0,
        schedule: schedule.trim(),
        description: description.trim(),
      },
    });
    queryClient.invalidateQueries({ queryKey: getGetGroupsQueryKey({ teacherId }) });
    reset();
    setModalVisible(false);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="المجموعات"
        subtitle={`${groups.length} مجموعة · ${totalStudents} طالب`}
        actions={[{ icon: "plus", onPress: () => setModalVisible(true) }]}
      />

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={groups}
          keyExtractor={(item) => item.id}
          scrollEnabled={groups.length > 0}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="book-open"
              title="مفيش مجموعات لسه"
              subtitle="اضغط + علشان تضيف أول مجموعة"
            />
          }
          renderItem={({ item }) => <GroupRow group={item} />}
        />
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={8}>
                <Feather name="x" size={24} color={colors.foreground} />
              </Pressable>
              <Txt weight="bold" size={18}>
                مجموعة جديدة
              </Txt>
            </View>
            <ScrollView
              contentContainerStyle={{ gap: 14, paddingBottom: 20 }}
              showsVerticalScrollIndicator={false}
            >
              <Field label="اسم المجموعة" value={name} onChange={setName} placeholder="مثال: رياضيات الصف الثالث" />
              <Field label="المادة" value={subject} onChange={setSubject} placeholder="مثال: الرياضيات" />
              <Field label="الصف الدراسي" value={grade} onChange={setGrade} placeholder="مثال: الصف الثالث الثانوي" />
              <Field label="السعر (ج.م)" value={price} onChange={setPrice} placeholder="مثال: 300" keyboardType="numeric" />
              <Field label="المواعيد" value={schedule} onChange={setSchedule} placeholder="مثال: السبت والثلاثاء 6 مساءً" />
              <Field label="الوصف" value={description} onChange={setDescription} placeholder="نبذة مختصرة عن المجموعة" multiline />
              <PrimaryButton
                label={createGroup.isPending ? "جاري الحفظ..." : "حفظ المجموعة"}
                icon="check"
                loading={createGroup.isPending}
                disabled={!canSave}
                onPress={save}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function GroupRow({ group }: { group: Group }) {
  const colors = useColors();
  return (
    <Card style={{ gap: 10, marginBottom: 12 }}>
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
            {group.nameAr}
          </Txt>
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
      <View style={styles.priceRow}>
        <Txt weight="bold" size={16} color={colors.primary}>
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
    </Card>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboardType,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "numeric";
  multiline?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Txt size={13} weight="semibold" color={colors.mutedForeground}>
        {label}
      </Txt>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType ?? "default"}
        multiline={multiline}
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            color: colors.foreground,
            height: multiline ? 80 : 46,
            textAlignVertical: multiline ? "top" : "center",
          },
        ]}
        textAlign="right"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === "web" ? 110 : 96,
  },
  metaRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "88%",
  },
  modalHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
  },
});
