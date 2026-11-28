import { Feather } from "@expo/vector-icons";
import { useGetParentChildren, getGetParentChildrenQueryKey } from "@workspace/api-client-react";
import React, { useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Card, Txt } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";

export function ChildSwitcher() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { session, selectChild } = useSession();
  const [modalVisible, setModalVisible] = useState(false);
  const parentId = session?.userId ?? "";
  const selectedChildId = session?.selectedChildId ?? "";

  const { data: children = [], isLoading } = useGetParentChildren(parentId, {
    query: { enabled: !!parentId, queryKey: getGetParentChildrenQueryKey(parentId) },
  });

  if (isLoading) {
    return (
      <View style={[styles.singleChild, { backgroundColor: "#8B5CF61A", borderColor: "#8B5CF633", justifyContent: "center" }]}>
        <ActivityIndicator color="#8B5CF6" />
      </View>
    );
  }

  if (children.length === 0) {
    return (
      <View style={[styles.singleChild, { backgroundColor: colors.muted, borderColor: colors.border, borderStyle: "dashed" }]}>
        <Feather name="users" size={20} color={colors.mutedForeground} />
        <Txt size={13} color={colors.mutedForeground} style={{ flex: 1, textAlign: "right" }}>
          لا يوجد أبناء مرتبطون بهذا الحساب
        </Txt>
      </View>
    );
  }

  const selectedChild = children.find((c) => c.id === selectedChildId) ?? children[0];

  if (children.length === 1) {
    return (
      <View style={[styles.singleChild, { backgroundColor: "#8B5CF61A", borderColor: "#8B5CF633" }]}>
        <View style={styles.avatar}>
          <Txt weight="bold" size={20} color="#8B5CF6">{selectedChild.name.charAt(0)}</Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt weight="bold" size={15}>{selectedChild.name}</Txt>
          <Txt size={12} color={colors.mutedForeground}>{selectedChild.grade}</Txt>
        </View>
        <Feather name="user-check" size={18} color="#8B5CF6" />
      </View>
    );
  }

  return (
    <>
      <Pressable
        onPress={() => setModalVisible(true)}
        style={({ pressed }) => [styles.singleChild, { backgroundColor: "#8B5CF61A", borderColor: "#8B5CF633", opacity: pressed ? 0.8 : 1 }]}
      >
        <View style={styles.avatar}>
          <Txt weight="bold" size={20} color="#8B5CF6">{selectedChild.name.charAt(0)}</Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt weight="bold" size={15}>{selectedChild.name}</Txt>
          <Txt size={12} color={colors.mutedForeground}>{selectedChild.grade}</Txt>
        </View>
        <Feather name="chevron-down" size={18} color="#8B5CF6" />
      </Pressable>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)} />
        <View style={[styles.sheet, { backgroundColor: colors.card, paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.handle} />
          <Txt weight="bold" size={18} style={{ marginBottom: 16, textAlign: "right" }}>اختر الابن</Txt>
          <ScrollView showsVerticalScrollIndicator={false}>
            {children.map((child) => (
              <Card
                key={child.id}
                onPress={async () => { await selectChild(child.id); setModalVisible(false); }}
                style={[styles.childItem, ...(child.id === selectedChildId ? [{ borderColor: "#8B5CF6", borderWidth: 2 }] : [])]}
              >
                <View style={styles.avatar}>
                  <Txt weight="bold" size={18} color="#8B5CF6">{child.name.charAt(0)}</Txt>
                </View>
                <View style={{ flex: 1 }}>
                  <Txt weight="semibold" size={15}>{child.name}</Txt>
                  <Txt size={12} color={colors.mutedForeground}>{child.grade}</Txt>
                </View>
                <View style={{ alignItems: "flex-end", gap: 2 }}>
                  <Txt weight="bold" size={13} color="#10B981">{child.avgScore}%</Txt>
                  <Txt size={11} color={colors.mutedForeground}>حضور {child.attendanceRate}%</Txt>
                </View>
                {child.id === selectedChildId && <Feather name="check-circle" size={18} color="#8B5CF6" style={{ marginRight: 4 }} />}
              </Card>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  singleChild: { flexDirection: "row-reverse", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 4 },
  avatar: { width: 42, height: 42, borderRadius: 12, backgroundColor: "#8B5CF61F", alignItems: "center", justifyContent: "center" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingTop: 12, maxHeight: "60%" },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#ccc", alignSelf: "center", marginBottom: 16 },
  childItem: { flexDirection: "row-reverse", alignItems: "center", gap: 12, marginBottom: 10 },
});
