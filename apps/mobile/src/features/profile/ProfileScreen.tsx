import { useState } from "react";
import Constants from "expo-constants";
import { Switch, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListRow } from "@/components/ui/ListRow";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AccountCard } from "@/features/profile/AccountCard";
import { ThemePicker } from "@/features/profile/ThemePicker";
import { moduleCatalog } from "@/features/modules";
import { NotificationSettings } from "@/features/notifications";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";

const timeZoneOptions = [
  { value: "Europe/Istanbul", label: "Türkiye (UTC+3)" },
  { value: "UTC", label: "UTC" },
] as const;

type TimeZoneValue = (typeof timeZoneOptions)[number]["value"];

export function ProfileScreen() {
  const {
    ready,
    accountPreferencesReady,
    serverPreferencesError,
    retryServerPreferences,
    enabledModules,
    timeZone,
    hapticsEnabled,
    setModuleEnabled,
    setTimeZone,
    setHapticsEnabled,
  } = useMobilePreferences();
  const [message, setMessage] = useState("");

  const run = async (action: () => Promise<void>, success: string) => {
    setMessage("");
    try {
      await action();
      setMessage(success);
    } catch {
      setMessage("Kaydedilemedi. Yeniden deneyebilirsin.");
    }
  };

  return (
    <Screen>
      <ScreenHeader showBack title="Profil ve ayarlar" subtitle="Uygulamayı kendi düzenine göre ayarla." />

      <AccountCard />
      <Card>
        <SectionHeader title="Görünüm" />
        <ThemePicker />
      </Card>

      <Card>
        <SectionHeader title="Bildirimler" />
        <NotificationSettings />
      </Card>

      <Card>
        <SectionHeader title="Geri bildirim" />
        <ListRow
          icon="phone-portrait-outline"
          iconColor={mobileTheme.colors.primary}
          iconTint={mobileTheme.colors.primarySoft}
          title="Tamamlamada haptik"
          subtitle="Bir planı tamamladığında kısa titreşim ver."
          trailing={
            <Switch
              accessibilityLabel="Plan tamamlamada haptik geri bildirimi"
              value={hapticsEnabled}
              disabled={!ready}
              onValueChange={value =>
                void run(
                  () => setHapticsEnabled(value),
                  value ? "Haptik geri bildirim açıldı." : "Haptik geri bildirim kapatıldı."
                )
              }
              trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
              thumbColor={mobileTheme.colors.surface}
            />
          }
        />
      </Card>

      <Card>
        <SectionHeader title="Görünen alanlar" />
        <Text style={styles.caption}>Kapattığın alanlar gizlenir; kayıtların silinmez.</Text>
        {!accountPreferencesReady && !serverPreferencesError ? (
          <Text style={styles.caption}>Hesap ayarları yükleniyor…</Text>
        ) : null}
        {serverPreferencesError ? (
          <EmptyState
            icon="cloud-offline-outline"
            title="Ayarlar yüklenemedi"
            message="Sunucu ayarlarına ulaşılamadı. Bağlantını kontrol edip yeniden dene."
            actionLabel="Yeniden dene"
            onAction={() => void retryServerPreferences()}
          />
        ) : null}
        {moduleCatalog.map(entry => {
          const enabled = enabledModules.has(entry.key);
          return (
            <ListRow
              key={entry.key}
              icon={entry.icon}
              iconColor={entry.color}
              iconTint={entry.tint}
              title={entry.title}
              subtitle={entry.description}
              trailing={
                <Switch
                  accessibilityLabel={`${entry.title} alanını göster`}
                  value={enabled}
                  disabled={!ready || !accountPreferencesReady}
                  onValueChange={value =>
                    void run(
                      () => setModuleEnabled(entry.key, value),
                      value ? `${entry.title} açıldı.` : `${entry.title} gizlendi.`
                    )
                  }
                  trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
                  thumbColor={mobileTheme.colors.surface}
                />
              }
            />
          );
        })}
      </Card>

      <Card>
        <SectionHeader title="Saat dilimi" />
        <Text style={styles.caption}>Gün sınırları ve çalışma kayıtları bu dilime göre hesaplanır.</Text>
        <SegmentedControl<TimeZoneValue>
          options={timeZoneOptions}
          value={timeZone === "UTC" ? "UTC" : "Europe/Istanbul"}
          disabled={!ready || !accountPreferencesReady}
          onChange={zone => void run(() => setTimeZone(zone), "Saat dilimi kaydedildi.")}
        />
      </Card>

      {message ? (
        <Text accessibilityLiveRegion="polite" style={styles.message}>
          {message}
        </Text>
      ) : null}

      <View style={styles.about}>
        <Text style={styles.caption}>İvme {Constants.expoConfig?.version ?? ""}</Text>
        <Text style={styles.caption}>Planların bu telefonda saklanır; çalışma kayıtların sunucuya gönderilir.</Text>
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  message: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep, textAlign: "center" },
  about: { alignItems: "center", gap: 4 },
}));
