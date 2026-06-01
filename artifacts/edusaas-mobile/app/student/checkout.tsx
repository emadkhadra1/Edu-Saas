import { Feather } from "@expo/vector-icons";
import {
  useGetGroupById,
  getGetGroupByIdQueryKey,
  useCheckoutPayment,
  getGetStudentPaymentsQueryKey,
  getGetEnrollmentsQueryKey,
  type CheckoutInputMethod,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import {
  Badge,
  Card,
  ErrorState,
  LoadingState,
  PrimaryButton,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";
import { formatEGP } from "@/lib/format";

type MethodOption = {
  id: CheckoutInputMethod;
  label: string;
  hint: string;
  icon: keyof typeof Feather.glyphMap;
};

const METHODS: MethodOption[] = [
  { id: "card", label: "بطاقة بنكية", hint: "فيزا / ماستركارد", icon: "credit-card" },
  { id: "vodafone_cash", label: "فودافون كاش", hint: "محفظة موبايل", icon: "smartphone" },
  { id: "fawry", label: "فوري", hint: "ادفع من أقرب منفذ", icon: "shopping-bag" },
  { id: "meeza", label: "ميزة", hint: "بطاقة ميزة الوطنية", icon: "credit-card" },
];

export default function Checkout() {
  const colors = useColors();
  const router = useRouter();
  const { group: groupId } = useLocalSearchParams<{ group: string }>();
  const { session } = useSession();
  const studentId = session?.userId ?? "";
  const queryClient = useQueryClient();

  const id = groupId ?? "";
  const group = useGetGroupById(id, {
    query: { enabled: !!id, queryKey: getGetGroupByIdQueryKey(id) },
  });

  const [method, setMethod] = useState<CheckoutInputMethod>("card");
  const checkout = useCheckoutPayment();

  async function pay() {
    if (!studentId || !id) return;
    try {
      const receipt = await checkout.mutateAsync({
        data: { studentId, groupId: id, method },
      });
      queryClient.invalidateQueries({
        queryKey: getGetStudentPaymentsQueryKey(studentId),
      });
      queryClient.invalidateQueries({
        queryKey: getGetEnrollmentsQueryKey({ studentId }),
      });
      queryClient.invalidateQueries();
      router.replace(`/student/receipt/${receipt.id}` as never);
    } catch {
      // surfaced via checkout.isError below
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="إتمام الاشتراك"
        subtitle="اختار طريقة الدفع وأكمل اشتراكك"
        onBack={() => router.back()}
      />

      {group.isLoading ? (
        <LoadingState />
      ) : group.isError || !group.data ? (
        <ErrorState onRetry={() => group.refetch()} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Order summary */}
          <Card style={{ gap: 10, marginBottom: 16 }}>
            <Txt weight="bold" size={16} numberOfLines={2}>
              {group.data.nameAr || group.data.name}
            </Txt>
            <View style={styles.row}>
              <Feather name="user" size={14} color={colors.mutedForeground} />
              <Txt size={13} color={colors.mutedForeground}>
                {group.data.teacherName}
              </Txt>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Badge label={group.data.subject} tone="info" />
            </View>
            <View style={styles.priceRow}>
              <Txt size={14} color={colors.mutedForeground}>
                الإجمالي شهريًا
              </Txt>
              <Txt weight="bold" size={20} color={colors.primary}>
                {formatEGP(group.data.price)}
              </Txt>
            </View>
          </Card>

          <Txt weight="bold" size={15} style={{ marginBottom: 12 }}>
            طريقة الدفع
          </Txt>
          <View style={{ gap: 10 }}>
            {METHODS.map((m) => {
              const active = method === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setMethod(m.id)}
                  style={[
                    styles.method,
                    {
                      backgroundColor: active ? colors.accent : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  <View
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      backgroundColor: active
                        ? colors.primary
                        : colors.muted,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather
                      name={m.icon}
                      size={20}
                      color={active ? "#fff" : colors.mutedForeground}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt weight="semibold" size={14}>
                      {m.label}
                    </Txt>
                    <Txt size={12} color={colors.mutedForeground}>
                      {m.hint}
                    </Txt>
                  </View>
                  <Feather
                    name={active ? "check-circle" : "circle"}
                    size={20}
                    color={active ? colors.primary : colors.border}
                  />
                </Pressable>
              );
            })}
          </View>

          <View style={styles.secure}>
            <Feather name="shield" size={15} color={colors.success} />
            <Txt size={12} color={colors.mutedForeground} style={{ flex: 1 }}>
              دفع آمن — المنصة بتجمع المبلغ وبتحوّله للمدرس أو المركز.
            </Txt>
          </View>

          {checkout.isError ? (
            <Txt size={13} color={colors.destructive} style={{ marginTop: 12 }}>
              حصلت مشكلة في الدفع، حاول تاني.
            </Txt>
          ) : null}

          <PrimaryButton
            label={
              checkout.isPending
                ? "جاري الدفع..."
                : `ادفع ${formatEGP(group.data.price)}`
            }
            icon="lock"
            loading={checkout.isPending}
            onPress={pay}
            style={{ marginTop: 18 }}
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === "web" ? 110 : 96,
  },
  row: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(100,116,139,0.2)",
  },
  method: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1.5,
  },
  secure: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
  },
});
