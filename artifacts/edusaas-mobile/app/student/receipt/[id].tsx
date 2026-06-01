import { Feather } from "@expo/vector-icons";
import {
  useGetPaymentById,
  getGetPaymentByIdQueryKey,
  type PaymentReceiptMethod,
} from "@workspace/api-client-react";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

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
import { formatEGP, formatDate } from "@/lib/format";

const METHOD_LABELS: Record<PaymentReceiptMethod, string> = {
  card: "بطاقة بنكية",
  vodafone_cash: "فودافون كاش",
  fawry: "فوري",
  meeza: "ميزة",
};

export default function Receipt() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const paymentId = id ?? "";

  const { data, isLoading, isError, refetch } = useGetPaymentById(paymentId, {
    query: { enabled: !!paymentId, queryKey: getGetPaymentByIdQueryKey(paymentId) },
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="إيصال الدفع" onBack={() => router.replace("/student/groups" as never)} />

      {isLoading ? (
        <LoadingState />
      ) : isError || !data ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: colors.success + "1F",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather name="check-circle" size={38} color={colors.success} />
            </View>
            <Txt weight="bold" size={20} style={{ marginTop: 14 }}>
              تم الدفع بنجاح
            </Txt>
            <Txt size={13} color={colors.mutedForeground} style={{ textAlign: "center", marginTop: 4 }}>
              اشتركت في {data.groupName} — مبسوطين إنك معانا!
            </Txt>
          </View>

          <Card style={{ gap: 14, marginTop: 20 }}>
            <View style={styles.cardHead}>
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
              <View style={{ flex: 1 }}>
                <Txt weight="bold" size={15} numberOfLines={2}>
                  {data.groupName}
                </Txt>
                <View style={{ flexDirection: "row-reverse", marginTop: 4 }}>
                  <Badge label={data.month} tone="neutral" />
                </View>
              </View>
            </View>

            <Row label="المبلغ المدفوع" value={formatEGP(data.amount)} bold />
            <Row label="طريقة الدفع" value={METHOD_LABELS[data.method]} />
            {data.reference ? <Row label="رقم العملية" value={data.reference} /> : null}
            <Row label="التاريخ" value={formatDate(data.paidAt)} />
            <View style={styles.statusRow}>
              <Txt size={13} color={colors.mutedForeground}>
                الحالة
              </Txt>
              <Badge label="مدفوع" tone="success" />
            </View>
          </Card>

          <View style={{ gap: 10, marginTop: 20 }}>
            <PrimaryButton
              label="روح لمجموعاتي"
              icon="users"
              onPress={() => router.replace("/student/groups" as never)}
            />
            <PrimaryButton
              label="مدفوعاتي"
              icon="file-text"
              variant="outline"
              onPress={() => router.replace("/student/payments" as never)}
            />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      <Txt size={13} color={colors.mutedForeground}>
        {label}
      </Txt>
      <Txt size={bold ? 16 : 14} weight={bold ? "bold" : "semibold"}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === "web" ? 110 : 96,
  },
  hero: { alignItems: "center" },
  cardHead: {
    flexDirection: "row-reverse",
    gap: 12,
    alignItems: "center",
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(100,116,139,0.2)",
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
