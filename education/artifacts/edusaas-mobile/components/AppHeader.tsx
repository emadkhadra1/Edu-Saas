import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Txt } from "@/components/ui";
import { useColors } from "@/hooks/useColors";

export interface HeaderAction {
  icon: keyof typeof Feather.glyphMap;
  onPress: () => void;
  badge?: number;
}

export function AppHeader({
  title,
  subtitle,
  onBack,
  actions,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: HeaderAction[];
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top + 8;

  return (
    <View
      style={[
        styles.wrap,
        {
          paddingTop: topPad,
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, flex: 1 }}>
          {onBack ? (
            <Pressable onPress={onBack} hitSlop={8}>
              <Feather name="chevron-right" size={26} color={colors.foreground} />
            </Pressable>
          ) : null}
          <View style={{ flex: 1 }}>
            <Txt weight="bold" size={22} numberOfLines={1}>
              {title}
            </Txt>
            {subtitle ? (
              <Txt size={13} color={colors.mutedForeground} numberOfLines={1}>
                {subtitle}
              </Txt>
            ) : null}
          </View>
        </View>
        {actions && actions.length ? (
          <View style={{ flexDirection: "row-reverse", gap: 6 }}>
            {actions.map((a, i) => (
              <Pressable key={i} onPress={a.onPress} hitSlop={8} style={styles.action}>
                <Feather name={a.icon} size={22} color={colors.foreground} />
                {a.badge && a.badge > 0 ? (
                  <View style={[styles.dot, { backgroundColor: colors.destructive }]} />
                ) : null}
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  action: { padding: 6 },
  dot: {
    position: "absolute",
    top: 4,
    left: 4,
    width: 9,
    height: 9,
    borderRadius: 5,
  },
});
