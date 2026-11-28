import { Feather } from "@expo/vector-icons";
import { useSignIn, useSSO } from "@clerk/expo";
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

export default function SignInScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn, errors, fetchStatus } = useSignIn();
  const { startSSOFlow } = useSSO();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const { error } = await signIn.password({ emailAddress, password });
      if (error) return;
      if (signIn.status === "complete") {
        await signIn.finalize({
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

  const topErr =
    errors?.fields?.identifier?.message ||
    errors?.fields?.password?.message ||
    errors?.global?.[0]?.message;

  const busy = submitting || fetchStatus === "fetching";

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
              سجّل دخولك للمتابعة إلى منصتك التعليمية
            </Txt>
          </LinearGradient>

          <View style={styles.body}>
            <Txt weight="bold" size={22} style={{ marginBottom: 4 }}>
              تسجيل الدخول
            </Txt>
            <Txt size={14} color={colors.mutedForeground} style={{ marginBottom: 20 }}>
              أدخل بياناتك للوصول إلى حسابك
            </Txt>

            {topErr ? (
              <View style={[styles.errorBox, { backgroundColor: "rgba(239,68,68,0.1)" }]}>
                <Txt size={13} color={colors.destructive}>
                  {topErr}
                </Txt>
              </View>
            ) : null}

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
                label="دخول"
                onPress={handleSubmit}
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
                ليس لديك حساب؟{" "}
              </Txt>
              <Link href="/(auth)/sign-up" asChild>
                <Pressable hitSlop={8}>
                  <Txt size={14} weight="bold" color={colors.primary}>
                    أنشئ حساب
                  </Txt>
                </Pressable>
              </Link>
            </View>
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
