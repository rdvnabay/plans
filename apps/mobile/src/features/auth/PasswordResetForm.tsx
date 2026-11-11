import { useMutation } from "@tanstack/react-query";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, Text, type TextInput, View } from "react-native";
import { isStrongPassword, isValidCode, isValidEmail, normalizeCode, normalizeEmail } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { useAuth } from "@/state/AuthSession";
import { useOnboarding } from "@/state/Onboarding";
import { mobileTheme, themedStyles } from "@/theme";
import { PasswordStrengthIndicator } from "./PasswordStrengthIndicator";

type Props = { initialEmail: string; onBack: () => void };

const CODE_SENT = "Bu adrese kayıtlı bir hesap varsa birkaç dakika içinde 6 haneli bir kod gelecek.";

function errorText(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Şifremi unuttum: 1) e-postaya kod iste, 2) kod + yeni şifre. Başarılı olunca oturum doğrudan açılır.
 * Kod iste adımı her zaman aynı mesajı gösterir; hangi adreslerin kayıtlı olduğu anlaşılmaz.
 */
export function PasswordResetForm({ initialEmail, onBack }: Props) {
  const auth = useAuth();
  const onboarding = useOnboarding();
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [codeRequested, setCodeRequested] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);

  const requestCode = useMutation({
    mutationFn: () => auth.requestPasswordReset(normalizeEmail(email)),
    onSuccess: () => setCodeRequested(true),
  });
  const reset = useMutation({
    mutationFn: async () => {
      await auth.resetPassword(normalizeEmail(email), normalizeCode(code), password);
      await onboarding.complete();
    },
  });
  const busy = requestCode.isPending || reset.isPending;

  const emailError = submitted && !isValidEmail(email) ? "Geçerli bir e-posta adresi gir." : undefined;
  const codeError = submitted && codeRequested && !isValidCode(code) ? "E-postadaki 6 haneli kodu gir." : undefined;
  const passwordError =
    submitted && codeRequested && !isStrongPassword(password) ? "Şifre aşağıdaki koşulları karşılamalı." : undefined;

  const failure = reset.error ?? requestCode.error;
  const status: Status = failure
    ? { tone: "error", text: errorText(failure, "İşlem tamamlanamadı. Tekrar dene.") }
    : codeRequested
      ? { tone: "success", text: CODE_SENT }
      : null;

  const sendCode = () => {
    setSubmitted(true);
    if (!isValidEmail(email)) return;
    reset.reset();
    requestCode.mutate();
  };

  const submitReset = () => {
    setSubmitted(true);
    if (!isValidCode(code) || !isStrongPassword(password)) return;
    reset.mutate();
  };

  return (
    <Card>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Şifreni sıfırla
        </Text>
        <Text style={styles.caption}>
          {codeRequested
            ? "E-postana gelen kodu ve yeni şifreni gir."
            : "Hesabının e-posta adresini yaz; sana bir doğrulama kodu gönderelim."}
        </Text>
      </View>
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
        returnKeyType="send"
        onSubmitEditing={sendCode}
        editable={!busy && !codeRequested}
      />

      {codeRequested ? (
        <>
          <TextField
            label="Doğrulama kodu"
            value={code}
            onChangeText={setCode}
            error={codeError}
            placeholder="123456"
            keyboardType="number-pad"
            maxLength={7}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            emphasized
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordInput.current?.focus()}
            editable={!busy}
          />
          <TextField
            ref={passwordInput}
            label="Yeni şifre"
            value={password}
            onChangeText={setPassword}
            error={passwordError}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={submitReset}
            editable={!busy}
          />
          <PasswordStrengthIndicator password={password} />
          <Button
            label="Şifreyi değiştir ve giriş yap"
            onPress={submitReset}
            loading={reset.isPending}
            disabled={busy}
          />
          <Button
            label="Kodu yeniden gönder"
            variant="secondary"
            onPress={sendCode}
            loading={requestCode.isPending}
            disabled={busy}
          />
        </>
      ) : (
        <Button label="Kod gönder" onPress={sendCode} loading={requestCode.isPending} disabled={busy} />
      )}

      <Pressable accessibilityRole="button" onPress={onBack} disabled={busy} style={styles.back}>
        <Text style={styles.backText}>Girişe dön</Text>
      </Pressable>
    </Card>
  );
}

const styles = themedStyles(() => ({
  header: { gap: 4 },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  back: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  backText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.primaryDeep },
}));
