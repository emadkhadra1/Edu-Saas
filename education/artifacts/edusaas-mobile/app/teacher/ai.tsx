import { Feather } from "@expo/vector-icons";
import {
  type GeneratedExam,
  useGenerateExamWithAi,
  useGetAiCredits,
} from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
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
  PrimaryButton,
  Txt,
} from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useSession } from "@/context/SessionContext";

type ExamType = "mcq" | "essay" | "mixed";
type Difficulty = "easy" | "medium" | "hard";

const TYPES: { key: ExamType; label: string }[] = [
  { key: "mcq", label: "اختيار من متعدد" },
  { key: "essay", label: "مقالي" },
  { key: "mixed", label: "مختلط" },
];
const DIFFS: { key: Difficulty; label: string }[] = [
  { key: "easy", label: "سهل" },
  { key: "medium", label: "متوسط" },
  { key: "hard", label: "صعب" },
];
const COUNTS = [5, 10, 15, 20];

export default function TeacherAi() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const id = session?.userId ?? "";

  const credits = useGetAiCredits({ userId: id });
  const generate = useGenerateExamWithAi();

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(10);
  const [type, setType] = useState<ExamType>("mcq");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [result, setResult] = useState<GeneratedExam | null>(null);

  const remaining = credits.data?.remainingCredits ?? 0;
  const canGenerate = subject.trim().length > 0 && topic.trim().length > 0 && !generate.isPending;

  const onGenerate = () => {
    Haptics.selectionAsync();
    setResult(null);
    generate.mutate(
      {
        data: {
          subject: subject.trim(),
          topic: topic.trim(),
          questionsCount: count,
          type,
          difficulty,
          language: "ar",
        },
      },
      {
        onSuccess: (data) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setResult(data);
          credits.refetch();
        },
        onError: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        },
      },
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="توليد اختبار بالذكاء"
        subtitle="أنشئ أسئلة جاهزة في ثوانٍ"
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Card style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: colors.primary + "1F",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Feather name="zap" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt size={13} color={colors.mutedForeground}>
              الرصيد المتاح
            </Txt>
            <Txt weight="bold" size={18}>
              {remaining} نقطة
            </Txt>
          </View>
        </Card>

        <Field label="المادة">
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="مثال: الرياضيات"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            textAlign="right"
          />
        </Field>

        <Field label="الموضوع">
          <TextInput
            value={topic}
            onChangeText={setTopic}
            placeholder="مثال: المعادلات التربيعية"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            textAlign="right"
          />
        </Field>

        <Field label="عدد الأسئلة">
          <View style={styles.chipRow}>
            {COUNTS.map((c) => (
              <Chip key={c} label={`${c}`} active={count === c} onPress={() => setCount(c)} />
            ))}
          </View>
        </Field>

        <Field label="نوع الأسئلة">
          <View style={styles.chipRow}>
            {TYPES.map((t) => (
              <Chip key={t.key} label={t.label} active={type === t.key} onPress={() => setType(t.key)} />
            ))}
          </View>
        </Field>

        <Field label="مستوى الصعوبة">
          <View style={styles.chipRow}>
            {DIFFS.map((d) => (
              <Chip key={d.key} label={d.label} active={difficulty === d.key} onPress={() => setDifficulty(d.key)} />
            ))}
          </View>
        </Field>

        <PrimaryButton
          label={generate.isPending ? "جاري التوليد..." : "توليد الاختبار"}
          icon="cpu"
          onPress={onGenerate}
          disabled={!canGenerate}
          loading={generate.isPending}
          style={{ marginTop: 8 }}
        />

        {generate.isError ? (
          <Txt size={13} color={colors.destructive} align="center" style={{ marginTop: 12 }}>
            حصل خطأ أثناء التوليد، حاول تاني
          </Txt>
        ) : null}

        {result ? (
          <View style={{ marginTop: 24 }}>
            <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <Txt weight="bold" size={17} style={{ flex: 1 }} numberOfLines={2}>
                {result.title}
              </Txt>
              <Badge label={`${result.creditsUsed} نقطة`} tone="info" />
            </View>
            {result.questions.map((qn, i) => (
              <Card key={i} style={{ marginBottom: 12, gap: 10 }}>
                <View style={{ flexDirection: "row-reverse", gap: 8 }}>
                  <View
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      backgroundColor: colors.primary,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Txt size={13} weight="bold" color="#fff">
                      {i + 1}
                    </Txt>
                  </View>
                  <Txt weight="semibold" size={15} style={{ flex: 1, lineHeight: 24 }}>
                    {qn.question}
                  </Txt>
                </View>
                {qn.options && qn.options.length > 0 ? (
                  <View style={{ gap: 6, paddingEnd: 34 }}>
                    {qn.options.map((opt, oi) => {
                      const correct = opt === qn.correctAnswer;
                      return (
                        <View
                          key={oi}
                          style={[
                            styles.option,
                            {
                              backgroundColor: correct ? colors.secondary + "1A" : colors.muted,
                              borderColor: correct ? colors.secondary : "transparent",
                            },
                          ]}
                        >
                          {correct ? (
                            <Feather name="check-circle" size={16} color={colors.secondary} />
                          ) : (
                            <View style={{ width: 16 }} />
                          )}
                          <Txt
                            size={13}
                            color={correct ? colors.secondary : colors.foreground}
                            weight={correct ? "semibold" : "regular"}
                            style={{ flex: 1 }}
                          >
                            {opt}
                          </Txt>
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <View style={[styles.answerBox, { backgroundColor: colors.secondary + "1A", paddingEnd: 34 }]}>
                    <Txt size={13} color={colors.secondary}>
                      الإجابة: {qn.correctAnswer}
                    </Txt>
                  </View>
                )}
              </Card>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 16, gap: 8 }}>
      <Txt weight="semibold" size={14}>
        {label}
      </Txt>
      {children}
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
    >
      <Txt size={13} weight="semibold" color={active ? "#fff" : colors.mutedForeground}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: Platform.OS === "web" ? 60 : 48 },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
  },
  chipRow: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  option: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  answerBox: { padding: 12, borderRadius: 10 },
});
