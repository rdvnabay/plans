import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, type TextInput, View } from "react-native";
import { isStrongPassword, isValidEmail, normalizeEmail } from "@personalhub/shared";
import { getAuthOptions } from "@/api/client";
import { googleSignInConfigured, requestGoogleIdToken } from "@/auth/google";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { useAuth } from "@/state/AuthSession";
import { mobileTheme, themedStyles } from "@/theme";
import { PasswordChecklist } from "./PasswordChecklist";
import { PasswordResetForm } from "./PasswordResetForm";

type Mode = "signIn" | "register";

const modes = [
  { value: "signIn", label: "Giriş yap" },
  { value: "register", label: "Hesap oluştur" },
] as const satisfies readonly { value: Mode; label: string }[];

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Giriş / kayıt. E-posta + şifre her zaman açık; Google düğmesi yalnız hem uygulama hem sunucu
 * ayarlandığında görünür; misafir girişi yalnız sunucu izin veriyorsa (geliştirme) sunulur.
 */
export function SignInScreen() {
  const auth = useAuth();
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resetting, setResetting] = useState(false);
  const passwordInput = useRef<TextInput>(null);

  const options = useQuery({ queryKey: ["auth-options"], queryFn: getAuthOptions, staleTime: 5 * 60_000, retry: 1 });
  const showGoogle = googleSignInConfigured && options.data?.googleEnabled === true;

  const credentials = useMutation({
    mutationFn: () =>
      mode === "signIn" ? auth.signIn(normalizeEmail(email), password) : auth.register(normalizeEmail(email), password),
  });
  const google = useMutation({
    mutationFn: async () => {
      const idToken = await requestGoogleIdToken();
      if (idToken) await auth.signInWithGoogle(idToken);
    },
  });
  const guest = useMutation({ mutationFn: auth.continueAsGuest });

  const busy = credentials.isPending || google.isPending || guest.isPending;
  const emailError = submitted && !isValidEmail(email) ? "Geçerli bir e-posta adresi gir." : undefined;
  const passwordError =
    submitted && (mode === "register" ? !isStrongPassword(password) : password.length === 0)
      ? mode === "register"
        ? "Şifre aşağıdaki koşulları karşılamalı."
        : "Şifreni gir."
      : undefined;

  const failure = credentials.error ?? google.error ?? guest.error;
  const status = failure
    ? { tone: "error" as const, text: errorMessage(failure, "İşlem tamamlanamadı. Tekrar dene.") }
    : auth.notice && !credentials.isSuccess
      ? { tone: "error" as const, text: auth.notice }
      : null;

  const submit = () => {
    setSubmitted(true);
    if (!isValidEmail(email) || (mode === "register" ? !isStrongPassword(password) : password.length === 0)) return;
    credentials.mutate();
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    setSubmitted(false);
    credentials.reset();
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <View style={styles.mark}>
          <Ionicons name="trending-up" size={30} color={mobileTheme.colors.onPrimary} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          İvme
        </Text>
        <Text style={styles.subtitle}>Planların, alışkanlıkların ve ilerlemen tek yerde.</Text>
      </View>

      {resetting ? (
        <PasswordResetForm initialEmail={normalizeEmail(email)} onBack={() => setResetting(false)} />
      ) : (
        <Card>
          <SegmentedControl options={modes} value={mode} onChange={changeMode} />
          <StatusMessage status={status} />

          <TextField
            label="E-posta"
            value={email}
            onChangeText={setEmail}
            error={emailError}
            placeholder="ornek@eposta.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="username"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordInput.current?.focus()}
            editable={!busy}
          />
          <TextField
            ref={passwordInput}
            label="Şifre"
            value={password}
            onChangeText={setPassword}
            error={passwordError}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            textContentType={mode === "register" ? "newPassword" : "password"}
            returnKeyType="go"
            onSubmitEditing={submit}
            editable={!busy}
          />
          <View style={styles.passwordActions}>
            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: showPassword }}
              accessibilityLabel="Şifreyi göster"
              onPress={() => setShowPassword(value => !value)}
              style={styles.reveal}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={mobileTheme.colors.textSecondary}
              />
              <Text style={styles.revealText}>{showPassword ? "Şifreyi gizle" : "Şifreyi göster"}</Text>
            </Pressable>
            {mode === "signIn" ? (
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={() => setResetting(true)}
                style={styles.reveal}
              >
                <Text style={styles.forgotText}>Şifremi unuttum</Text>
              </Pressable>
            ) : null}
          </View>

          {mode === "register" ? <PasswordChecklist password={password} /> : null}

          <Button
            label={mode === "signIn" ? "Giriş yap" : "Hesap oluştur"}
            onPress={submit}
            loading={credentials.isPending}
            disabled={busy}
          />
        </Card>
      )}

      {!resetting && (showGoogle || options.data?.guestEnabled) ? (
        <View style={styles.alternatives}>
          <View style={styles.dividerRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={styles.divider} />
            <Text style={styles.dividerText}>veya</Text>
            <View style={styles.divider} />
          </View>
          {showGoogle ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Google ile devam et"
              accessibilityState={{ disabled: busy, busy: google.isPending }}
              disabled={busy}
              onPress={() => google.mutate()}
              style={({ pressed }) => [styles.google, pressed && styles.pressed, busy && styles.inactive]}
            >
              {google.isPending ? (
                <ActivityIndicator color={mobileTheme.colors.text} />
              ) : (
                <Ionicons name="logo-google" size={20} color={mobileTheme.colors.text} />
              )}
              <Text style={styles.googleText}>Google ile devam et</Text>
            </Pressable>
          ) : null}
          {options.data?.guestEnabled ? (
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => guest.mutate()}
              style={({ pressed }) => [styles.guest, pressed && styles.pressed]}
            >
              <Text style={styles.guestText}>Misafir olarak dene</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <Text style={styles.footnote}>
        Oturumun bu cihazda şifreli olarak saklanır. Çıkış yaptığında sunucudaki oturum da kapanır.
      </Text>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  hero: { alignItems: "center", gap: 8, paddingTop: 24, paddingBottom: 4 },
  mark: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primary,
  },
  title: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary, textAlign: "center" },
  passwordActions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: -8 },
  reveal: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 6 },
  forgotText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  revealText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  alternatives: { gap: 12 },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  divider: { flex: 1, height: 1, backgroundColor: mobileTheme.colors.border },
  dividerText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  google: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  googleText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  guest: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  guestText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.primaryDeep },
  pressed: { opacity: 0.85 },
  inactive: { opacity: 0.55 },
  footnote: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));
