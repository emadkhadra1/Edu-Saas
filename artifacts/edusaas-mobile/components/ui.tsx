import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

const FONT = {
  regular: "Cairo_400Regular",
  medium: "Cairo_500Medium",
  semibold: "Cairo_600SemiBold",
  bold: "Cairo_700Bold",
} as const;

export const fonts = FONT;

/* ---------------- Text ---------------- */

type TxtProps = {
  children: React.ReactNode;
  weight?: keyof typeof FONT;
  size?: number;
  color?: string;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
  align?: "auto" | "left" | "right" | "center";
};

export function Txt({
  children,
  weight = "regular",
  size = 15,
  color,
  style,
  numberOfLines,
  align = "right",
}: TxtProps) {
  const colors = useColors();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        {
          fontFamily: FONT[weight],
          fontSize: size,
          color: color ?? colors.foreground,
          textAlign: align,
          writingDirection: "rtl",
        },
        style as TextStyle,
      ]}
    >
      {children}
    </Text>
  );
}

/* ---------------- Card ---------------- */

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  onPress?: () => void;
}) {
  const colors = useColors();
  const base: ViewStyle = {
    backgroundColor: colors.card,
    borderRadius: colors.radius,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 16,
  };
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [base, style as ViewStyle, pressed && { opacity: 0.7 }]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style as ViewStyle]}>{children}</View>;
}

/* ---------------- Badge ---------------- */

const TONES = {
  success: { bg: "rgba(22,163,74,0.12)", fg: "#16A34A" },
  warning: { bg: "rgba(245,158,11,0.14)", fg: "#B45309" },
  danger: { bg: "rgba(239,68,68,0.12)", fg: "#DC2626" },
  info: { bg: "rgba(79,70,229,0.12)", fg: "#4F46E5" },
  neutral: { bg: "rgba(100,116,139,0.14)", fg: "#475569" },
} as const;

export function Badge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: keyof typeof TONES;
}) {
  const t = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Text style={{ color: t.fg, fontFamily: FONT.semibold, fontSize: 12 }}>
        {label}
      </Text>
    </View>
  );
}

/* ---------------- Avatar ---------------- */

export function Avatar({
  name,
  size = 48,
  tone = "primary",
}: {
  name: string;
  size?: number;
  tone?: "primary" | "secondary";
}) {
  const colors = useColors();
  const bg = tone === "primary" ? colors.primary : colors.secondary;
  const letters = name?.trim()?.[0] ?? "؟";
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          color: "#fff",
          fontFamily: FONT.bold,
          fontSize: size * 0.4,
        }}
      >
        {letters}
      </Text>
    </View>
  );
}

/* ---------------- Progress bar ---------------- */

export function ProgressBar({
  value,
  color,
  height = 8,
}: {
  value: number; // 0..100
  color?: string;
  height?: number;
}) {
  const colors = useColors();
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View
      style={{
        height,
        backgroundColor: colors.muted,
        borderRadius: height,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          width: `${pct}%`,
          height: "100%",
          backgroundColor: color ?? colors.primary,
          borderRadius: height,
        }}
      />
    </View>
  );
}

/* ---------------- Stat card ---------------- */

export function StatCard({
  icon,
  label,
  value,
  tint,
  style,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  tint?: string;
  style?: ViewStyle;
}) {
  const colors = useColors();
  const c = tint ?? colors.primary;
  return (
    <Card style={{ flex: 1, gap: 10, ...(style as object) }}>
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          backgroundColor: c + "1F",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name={icon} size={19} color={c} />
      </View>
      <Txt weight="bold" size={20}>
        {value}
      </Txt>
      <Txt size={12} color={colors.mutedForeground}>
        {label}
      </Txt>
    </Card>
  );
}

/* ---------------- Section header ---------------- */

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.sectionHeader}>
      <Txt weight="bold" size={17}>
        {title}
      </Txt>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Txt size={13} color={colors.primary} weight="semibold">
            {actionLabel}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------------- Buttons ---------------- */

export function PrimaryButton({
  label,
  onPress,
  icon,
  loading,
  disabled,
  variant = "solid",
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Feather.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  variant?: "solid" | "outline";
  style?: ViewStyle;
}) {
  const colors = useColors();
  const isOutline = variant === "outline";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: isOutline ? "transparent" : colors.primary,
          borderColor: colors.primary,
          borderWidth: isOutline ? 1.5 : 0,
          borderRadius: colors.radius,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? colors.primary : "#fff"} />
      ) : (
        <>
          {icon ? (
            <Feather
              name={icon}
              size={18}
              color={isOutline ? colors.primary : "#fff"}
            />
          ) : null}
          <Text
            style={{
              color: isOutline ? colors.primary : "#fff",
              fontFamily: FONT.bold,
              fontSize: 15,
            }}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function IconChip({
  icon,
  onPress,
  color,
  badge,
}: {
  icon: keyof typeof Feather.glyphMap;
  onPress: () => void;
  color?: string;
  badge?: number;
}) {
  const colors = useColors();
  return (
    <Pressable onPress={onPress} hitSlop={8} style={{ padding: 4 }}>
      <Feather name={icon} size={22} color={color ?? colors.foreground} />
      {badge && badge > 0 ? (
        <View style={[styles.dot, { backgroundColor: colors.destructive }]}>
          <Text style={{ color: "#fff", fontSize: 10, fontFamily: FONT.bold }}>
            {badge > 9 ? "9+" : badge}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/* ---------------- States ---------------- */

export function LoadingState() {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export function EmptyState({
  icon = "inbox",
  title,
  subtitle,
}: {
  icon?: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
}) {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.muted,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 14,
        }}
      >
        <Feather name={icon} size={28} color={colors.mutedForeground} />
      </View>
      <Txt weight="bold" size={16} align="center">
        {title}
      </Txt>
      {subtitle ? (
        <Txt
          size={13}
          color={colors.mutedForeground}
          align="center"
          style={{ marginTop: 6, maxWidth: 260 }}
        >
          {subtitle}
        </Txt>
      ) : null}
    </View>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  const colors = useColors();
  return (
    <View style={styles.center}>
      <Feather name="wifi-off" size={32} color={colors.mutedForeground} />
      <Txt weight="bold" size={16} align="center" style={{ marginTop: 12 }}>
        تعذّر تحميل البيانات
      </Txt>
      <Txt
        size={13}
        color={colors.mutedForeground}
        align="center"
        style={{ marginTop: 6 }}
      >
        تأكد من اتصالك بالإنترنت وحاول مرة أخرى
      </Txt>
      {onRetry ? (
        <View style={{ marginTop: 16 }}>
          <PrimaryButton label="إعادة المحاولة" icon="refresh-cw" onPress={onRetry} variant="outline" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  sectionHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  btn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    paddingHorizontal: 20,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    minHeight: 240,
  },
  dot: {
    position: "absolute",
    top: -4,
    left: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
});
