import { useState } from "react";
import Constants from "expo-constants";
import { Ionicons } from "@expo/vector-icons";
import { nativeThemes } from "@personalhub/ui-tokens/native";
import { Switch, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListRow } from "@/components/ui/ListRow";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { AccountCard, SessionCard } from "@/features/profile/AccountCard";
import { ThemePicker } from "@/features/profile/ThemePicker";
import { moduleCatalog } from "@/features/modules";
import { NotificationSettings, useNotificationPermission, useNotificationPreferences } from "@/features/notifications";
import { useAuth } from "@/state/AuthSession";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

const timeZoneOptions = [
  { value: "Europe/Istanbul", label: "Türkiye (UTC+3)" },
  { value: "UTC", label: "UTC" },
] as const;

type TimeZoneValue = (typeof timeZoneOptions)[number]["value"];

export type SettingSheetKey = "appearance" | "notifications" | "modules" | "preferences" | "account";

export function ProfileScreen() {
  const auth = useAuth();
  const isUser = auth.status === "user";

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

  const { themeId, mode } = useThemePreferences();
  const notifPref = useNotificationPreferences().data;
  const notifPerm = useNotificationPermission().data;
  const notificationsOn = Boolean(notifPref?.enabled && notifPerm === "granted");
  const themeName = nativeThemes[themeId]?.name ?? nativeThemes.cobalt.name;
  const modeLabel = mode === "system" ? "Sistem" : mode === "dark" ? "Koyu" : "Açık";

  const [activeSheet, setActiveSheet] = useState<SettingSheetKey | null>(null);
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

      {/* Instagram/GitHub tarzı Profil Hero Kartı */}
      <AccountCard />

      {/* Instagram/GitHub Ayarlar Tarzı Dikey Kategori Listesi (Yatay kaydırma yok, tüm seçenekler tek bakışta) */}
      <Card>
        <SectionHeader title="Ayarlar" />

        <ListRow
          icon="color-palette-outline"
          iconColor={mobileTheme.colors.primary}
          iconTint={mobileTheme.colors.primarySoft}
          title="Görünüm"
          subtitle={`Tema: ${themeName} · Mod: ${modeLabel}`}
          showDivider
          onPress={() => setActiveSheet("appearance")}
          accessibilityHint="Görünüm ve renk teması ayarlarını açar"
        />

        <ListRow
          icon="notifications-outline"
          iconColor={mobileTheme.colors.primary}
          iconTint={mobileTheme.colors.primarySoft}
          title="Bildirimler"
          subtitle={notificationsOn ? "Hatırlatmalar açık" : "Hatırlatmalar kapalı"}
          showDivider
          onPress={() => setActiveSheet("notifications")}
          accessibilityHint="Bildirim ve hatırlatma ayarlarını açar"
        />

        <ListRow
          icon="grid-outline"
          iconColor={mobileTheme.colors.primary}
          iconTint={mobileTheme.colors.primarySoft}
          title="Görünen alanlar"
          subtitle={`${enabledModules.size} alan açık`}
          showDivider
          onPress={() => setActiveSheet("modules")}
          accessibilityHint="Görünen alan ve modül tercihlerini açar"
        />

        <ListRow
          icon="options-outline"
          iconColor={mobileTheme.colors.primary}
          iconTint={mobileTheme.colors.primarySoft}
          title="Genel tercihler"
          subtitle={`${timeZone === "UTC" ? "UTC" : "Türkiye (UTC+3)"} · Haptik ${hapticsEnabled ? "açık" : "kapalı"}`}
          showDivider
          onPress={() => setActiveSheet("preferences")}
          accessibilityHint="Saat dilimi ve haptik titreşim ayarlarını açar"
        />

        <ListRow
          icon="shield-checkmark-outline"
          iconColor={mobileTheme.colors.primary}
          iconTint={mobileTheme.colors.primarySoft}
          title="Hesap ve güvenlik"
          subtitle={isUser ? "Oturum ve cihaz seçenekleri" : "Giriş yap veya hesap oluştur"}
          onPress={() => setActiveSheet("account")}
          accessibilityHint="Hesap doğrulama ve oturumu kapatma işlemlerini açar"
        />
      </Card>

      {/* Görünüm Paneli (Bottom Sheet) */}
      <Sheet visible={activeSheet === "appearance"} title="Görünüm ve Tema" onClose={() => setActiveSheet(null)}>
        <View style={styles.sheetContent}>
          <ThemePicker />
        </View>
      </Sheet>

      {/* Bildirimler Paneli (Bottom Sheet) */}
      <Sheet
        visible={activeSheet === "notifications"}
        title="Bildirim ve Hatırlatmalar"
        onClose={() => setActiveSheet(null)}
      >
        <View style={styles.sheetContent}>
          <NotificationSettings />
        </View>
      </Sheet>

      {/* Görünen Alanlar Paneli (Bottom Sheet) */}
      <Sheet visible={activeSheet === "modules"} title="Görünen Alanlar" onClose={() => setActiveSheet(null)}>
        <View style={styles.sheetContent}>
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
          {moduleCatalog.map((entry, index) => {
            const enabled = enabledModules.has(entry.key);
            return (
              <ListRow
                key={entry.key}
                icon={entry.icon}
                iconColor={entry.color}
                iconTint={entry.tint}
                title={entry.title}
                subtitle={entry.description}
                showDivider={index < moduleCatalog.length - 1}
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
        </View>
      </Sheet>

      {/* Genel Tercihler Paneli (Bottom Sheet) */}
      <Sheet visible={activeSheet === "preferences"} title="Genel Tercihler" onClose={() => setActiveSheet(null)}>
        <View style={styles.sheetContent}>
          <ListRow
            icon="phone-portrait-outline"
            iconColor={mobileTheme.colors.primary}
            iconTint={mobileTheme.colors.primarySoft}
            title="Tamamlamada haptik"
            subtitle="Bir planı tamamladığında kısa titreşim ver."
            showDivider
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

          <View style={styles.timeZoneSection}>
            <View style={styles.timeZoneCopy}>
              <Text style={styles.fieldLabel}>Saat dilimi</Text>
              <Text style={styles.caption}>Gün sınırları ve çalışma kayıtları bu dilime göre hesaplanır.</Text>
            </View>
            <SegmentedControl<TimeZoneValue>
              options={timeZoneOptions}
              value={timeZone === "UTC" ? "UTC" : "Europe/Istanbul"}
              disabled={!ready || !accountPreferencesReady}
              onChange={zone => void run(() => setTimeZone(zone), "Saat dilimi kaydedildi.")}
            />
          </View>
        </View>
      </Sheet>

      {/* Hesap ve Güvenlik Paneli (Bottom Sheet) */}
      <Sheet visible={activeSheet === "account"} title="Hesap ve Güvenlik" onClose={() => setActiveSheet(null)}>
        <View style={styles.sheetContent}>
          <SessionCard />
        </View>
      </Sheet>

      {message ? (
        <View style={styles.messageBanner}>
          <Ionicons name="checkmark-circle" size={16} color={mobileTheme.colors.primary} />
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {message}
          </Text>
        </View>
      ) : null}

      <View style={styles.about}>
        <Text style={styles.version}>Devam {Constants.expoConfig?.version ?? ""}</Text>
        <Text style={styles.caption}>Planların bu telefonda saklanır; çalışma kayıtların sunucuya gönderilir.</Text>
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  sheetContent: { gap: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.md },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  fieldLabel: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  timeZoneSection: { gap: mobileTheme.spacing.sm, paddingTop: mobileTheme.spacing.sm },
  timeZoneCopy: { gap: mobileTheme.spacing.xxs },
  messageBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  message: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  about: { alignItems: "center", gap: mobileTheme.spacing.xs, paddingVertical: mobileTheme.spacing.sm },
  version: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
}));
