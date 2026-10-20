import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Text, View } from "react-native";
import { isValidCode, normalizeCode } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { mobileTheme, themedStyles } from "@/theme";

function errorText(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Doğrulanmamış e-posta: kayıtta gönderilen 6 haneli kodu girme ve yeniden isteme.
 * Doğrulama, şifre sıfırlama ve yönetici gibi ayrıcalıkların ön koşuludur.
 */
export function EmailVerification({ email }: { email: string | null }) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const confirm = useMutation({
    mutationFn: () => mobileApi.confirmEmail(normalizeCode(code)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["auth", "me"] }),
  });
  const resend = useMutation({ mutationFn: mobileApi.resendEmailConfirmation });
  const busy = confirm.isPending || resend.isPending;

  const failure = confirm.error ?? resend.error;
  const status: Status = failure
    ? { tone: "error", text: errorText(failure, "İşlem tamamlanamadı. Tekrar dene.") }
    : resend.isSuccess
      ? { tone: "success", text: "Yeni kod gönderildi. Gelen kutunu ve gereksiz klasörünü kontrol et." }
      : null;

  const submit = () => {
    setSubmitted(true);
    if (!isValidCode(code)) return;
    resend.reset();
    confirm.mutate();
  };

  return (
    <View style={styles.panel}>
      <Text style={styles.title}>E-postanı doğrula</Text>
      <Text style={styles.caption}>
        {email ? `${email} adresine gönderdiğimiz 6 haneli kodu gir.` : "E-postana gönderdiğimiz 6 haneli kodu gir."}
      </Text>
      <StatusMessage status={status} />
      <TextField
        label="Doğrulama kodu"
        value={code}
        onChangeText={setCode}
        error={submitted && !isValidCode(code) ? "E-postadaki 6 haneli kodu gir." : undefined}
        placeholder="123456"
        keyboardType="number-pad"
        maxLength={7}
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        editable={!busy}
      />
      <Button label="Doğrula" onPress={submit} loading={confirm.isPending} disabled={busy} />
      <Button
        label="Kodu yeniden gönder"
        variant="secondary"
        onPress={() => resend.mutate()}
        loading={resend.isPending}
        disabled={busy}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  panel: {
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
}));
