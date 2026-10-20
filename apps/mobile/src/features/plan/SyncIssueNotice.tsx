import { useState } from "react";
import { AccessibilityInfo, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { planSyncFailureActions, usePlanSyncFailures } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

const CONFIRM_TEXT = "Kaydedilemeyen değişiklikler bu cihazdan silinsin mi? Plan sunucudaki haline döner.";
const ACTION_ERROR_TEXT = "Değişiklik uygulanamadı. Yeniden dene.";

/**
 * Sunucunun reddettiği plan değişikliklerini nazikçe bildirir; yoksa hiçbir şey çizmez. Değişiklikler cihazda
 * korunur: kullanıcı yeniden gönderebilir ya da (onaylayarak) sunucudaki plana dönebilir.
 */
export function SyncIssueNotice() {
  const failures = usePlanSyncFailures();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionFailed, setActionFailed] = useState(false);
  if (failures.length === 0) {
    // Kayıtlar başka yoldan çözüldüyse sonraki bildirim onay sorusuyla ya da eski hatayla açılmasın.
    if (confirming) setConfirming(false);
    if (actionFailed) setActionFailed(false);
    return null;
  }

  const run = async (action: () => Promise<void>, announcement: string) => {
    setBusy(true);
    setActionFailed(false);
    try {
      await action();
      setConfirming(false);
      AccessibilityInfo.announceForAccessibility(announcement);
    } catch {
      // Depo yazılamadı: kayıtlar yerinde kalır, kullanıcı yeniden deneyebilir.
      setActionFailed(true);
    } finally {
      setBusy(false);
    }
  };
  const openConfirm = () => {
    setConfirming(true);
    AccessibilityInfo.announceForAccessibility(CONFIRM_TEXT);
  };

  // Doğrulama hatasında sunucunun gerekçesi gösterilir; kullanıcı planı ona göre düzeltebilir.
  const reason = [...failures].reverse().find(item => item.message)?.message;
  const text = confirming
    ? CONFIRM_TEXT
    : `${failures.length} plan değişikliği sunucuya kaydedilemedi. Değişikliklerin bu cihazda saklanıyor; yeniden gönderebilir ya da sunucudaki plana dönebilirsin.${reason ? `\n${reason}` : ""}`;

  return (
    <View style={styles.container}>
      <StatusMessage status={{ tone: "error", text: actionFailed ? `${text}\n${ACTION_ERROR_TEXT}` : text }} />
      {confirming ? (
        <View style={styles.actions}>
          <Button
            label="Vazgeç"
            variant="secondary"
            block={false}
            disabled={busy}
            onPress={() => setConfirming(false)}
          />
          <Button
            label="Sil"
            variant="danger"
            block={false}
            loading={busy}
            onPress={() =>
              void run(planSyncFailureActions.discard, "Değişiklikler silindi, plan sunucudaki haline dönüyor.")
            }
          />
        </View>
      ) : (
        <View style={styles.actions}>
          <Button
            label="Yeniden gönder"
            variant="secondary"
            block={false}
            loading={busy}
            onPress={() => void run(planSyncFailureActions.retry, "Değişiklikler yeniden gönderiliyor.")}
          />
          <Button label="Sunucudakini kullan" variant="secondary" block={false} disabled={busy} onPress={openConfirm} />
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: mobileTheme.spacing.sm },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: mobileTheme.spacing.sm },
}));
