import { Feather } from "@expo/vector-icons";
import { useSignUp, useSSO } from "@clerk/expo";
import * as AuthSession from "expo-auth-session";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import React, { useCallback, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrimaryButton, Txt } from "@/components/ui";
import { useColors } from "@/hooks/useColors";

WebBrowser.maybeCompleteAuthSession();

export default function SignUpScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signUp, errors, fetchStatus } = useSignUp();
  const { startSSOFlow } = useSSO();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);

  const handleSignUp = async () => {
    setSubmitting(true);
    try {
      const { error } = await signUp.password({ emailAddress, password });
      if (error) return;
      await signUp.verifications.sendEmailCode();
      setPendingVerification(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async () => {
    setSubmitting(true);
    try {
      await signUp.verifications.verifyEmailCode({ code });
      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: () => router.replace("/"),
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = useCallback(async () => {
    setGoogleLoading(true);
    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl: AuthSession.makeRedirectUri(),
      });
      if (createdSessionId && setActive) {
        await setActive({
          session: createdSessionId,
          navigate: () => router.replace("/"),
        });
      }
    } catch {
      // user cancelled or flow failed; stay on screen
    } finally {
      setGoogleLoading(false);
    }
  }, [router, startSSOFlow]);

  const busy = submitting || fetchStatus === "fetching";
  const topErr =
    errors?.fields?.emailAddress?.message ||
    errors?.fields?.password?.message ||
    errors?.fields?.code?.message ||
    errors?.global?.[0]?.message;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient
            colors={[colors.primary, "#3730A3", colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: insets.top + 40 }]}
          >
            <View style={styles.logoBadge}>
              <Feather name="book-open" size={28} color="#fff" />
            </View>
            <Txt weight="bold" size={28} color="#fff" align="center">
              EduSaaS
            </Txt>
            <Txt
              size={14}
              color="rgba(255,255,255,0.9)"
              align="center"
              style={{ marginTop: 6 }}
            >
              انضم إلى EduSaaS وابدأ رحلتك التعليمية
            </Txt>
          </LinearGradient>

          <View style={styles.body}>
            {topErr ? (
              <View style={[styles.errorBox, { backgroundColor: "rgba(239,68,68,0.1)" }]}>
                <Txt size={13} color={colors.destructive}>
                  {topErr}
                </Txt>
              </View>
            ) : null}

            {pendingVerification ? (
              <>
                <Txt weight="bold" size={22} style={{ marginBottom: 4 }}>
                  تأكيد البريد الإلكتروني
                </Txt>
                <Txt size={14} color={colors.mutedForeground} style={{ marginBottom: 20 }}>
                  أدخل الكود الذي أرسلناه إلى بريدك الإلكتروني
                </Txt>

                <Txt size={13} weight="semibold" style={{ marginBottom: 6 }}>
                  كود التأكيد
                </Txt>
                <TextInput
                  style={[styles.input, styles.codeInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                  value={code}
                  onChangeText={setCode}
                  placeholder="------"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="number-pad"
                  textAlign="center"
                />

                <View style={{ marginTop: 24 }}>
                  <PrimaryButton
                    label="تأكيد وإنشاء الحساب"
                    onPress={handleVerify}
                    loading={busy}
                    disabled={!code || busy}
                  />
                </View>

                <Pressable
                  onPress={() => signUp.verifications.sendEmailCode()}
                  hitSlop={8}
                  style={{ marginTop: 18, alignSelf: "center" }}
                >
                  <Txt size={14} weight="semibold" color={colors.primary}>
                    إعادة إرسال الكود
                  </Txt>
                </Pressable>
              </>
            ) : (
              <>
                <Txt weight="bold" size={22} style={{ marginBottom: 4 }}>
                  إنشاء حساب جديد
                </Txt>
                <Txt size={14} color={colors.mutedForeground} style={{ marginBottom: 20 }}>
                  سجّل ببريدك الإلكتروني للبدء
                </Txt>

                <Txt size={13} weight="semibold" style={{ marginBottom: 6 }}>
                  البريد الإلكتروني
                </Txt>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                  value={emailAddress}
                  onChangeText={setEmailAddress}
                  placeholder="name@school.edu.eg"
                  placeholderTextColor={colors.mutedForeground}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  textAlign="right"
                />

                <Txt size={13} weight="semibold" style={{ marginTop: 16, marginBottom: 6 }}>
                  كلمة المرور
                </Txt>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={colors.mutedForeground}
                  secureTextEntry
                  textAlign="right"
                />

                <View style={{ marginTop: 24 }}>
                  <PrimaryButton
                    label="إنشاء الحساب"
                    onPress={handleSignUp}
                    loading={busy}
                    disabled={!emailAddress || !password || busy}
                  />
                </View>

                <View style={styles.dividerRow}>
                  <View style={[styles.line, { backgroundColor: colors.border }]} />
                  <Txt size={12} color={colors.mutedForeground} style={{ marginHorizontal: 12 }}>
                    أو
                  </Txt>
                  <View style={[styles.line, { backgroundColor: colors.border }]} />
                </View>

                <PrimaryButton
                  label="المتابعة باستخدام Google"
                  icon="chrome"
                  variant="outline"
                  loading={googleLoading}
                  onPress={handleGoogle}
                />

                <View style={styles.footerRow}>
                  <Txt size={14} color={colors.mutedForeground}>
                    لديك حساب بالفعل؟{" "}
                  </Txt>
                  <Link href="/(auth)/sign-in" asChild>
                    <Pressable hitSlop={8}>
                      <Txt size={14} weight="bold" color={colors.primary}>
                        سجّل دخولك
                      </Txt>
                    </Pressable>
                  </Link>
                </View>
              </>
            )}

            {/* Required for sign-up — Clerk bot protection */}
            <View nativeID="clerk-captcha" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingBottom: 36,
    paddingHorizontal: 24,
    alignItems: "center",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    fontFamily: "Cairo_500Medium",
    fontSize: 15,
    writingDirection: "rtl",
  },
  codeInput: {
    letterSpacing: 8,
    fontSize: 20,
  },
  errorBox: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  footerRow: {
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
  },
});
