import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Switch, Text, View } from "react-native";
import { Chip } from "@/components/ui/Chip";
import { ListRow } from "@/components/ui/ListRow";
import { TimeStepper } from "@/components/ui/TimeStepper";
import {
  leadLabel,
  useEnableNotifications,
  useNotificationPermission,
} from "@/features/notifications/notificationPermission";
import {
  openExactAlarmSettings,
  openSystemSettings,
  supportsExactAlarmSetting,
} from "@/features/notifications/notifications";
import {
  PLAN_LEAD_OPTIONS,
  defaultNotificationPreferences,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  type NotificationPreferences,
} from "@/features/notifications/notificationPreferences";
import { mobileTheme, themedStyles } from "@/theme";

/** Profil ekranındaki Bildirimler bölümü. Varsayılan kapalıdır; açılırken izin istenir. */
export function NotificationSettings() {
  const preferences = useNotificationPreferences().data ?? defaultNotificationPreferences;
  const permission = useNotificationPermission().data;
  const update = useUpdateNotificationPreferences();
  const enable = useEnableNotifications();
  const [asking, setAsking] = useState(false);

  const set = (patch: Partial<NotificationPreferences>) => update.mutate({ ...preferences, ...patch });
  const blocked = permission === "blocked";
  // İzin sistemden geri alındıysa anahtar açık görünmez; tercih korunur, izin dönünce kendiliğinden sürer.
  const on = preferences.enabled && permission === "granted";

  const toggle = async (value: boolean) => {
    if (!value) return set({ enabled: false });
    setAsking(true);
    try {
      await enable();
    } finally {
      setAsking(false);
    }
  };

  return (
    <View style={styles.stack}>
      <ListRow
        icon="notifications-outline"
        title="Hatırlatmalar"
        subtitle={on ? "Açık · yalnız bu cihazda" : "Plan saatinde nazikçe hatırlatır"}
        trailing={
          <Switch
            accessibilityLabel="Hatırlatmalar"
            value={on}
            disabled={asking}
            onValueChange={value => void toggle(value)}
            trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
            thumbColor={mobileTheme.colors.surface}
          />
        }
      />

      {blocked ? (
        <View style={styles.blocked}>
          <Ionicons name="information-circle-outline" size={20} color={mobileTheme.colors.textSecondary} />
          <Text style={styles.blockedText}>Bildirim izni kapalı. Açmak için telefonun ayarlarından izin ver.</Text>
          <Pressable accessibilityRole="button" onPress={() => void openSystemSettings()} style={styles.settingsLink}>
            <Text style={styles.settingsLinkText}>Ayarları aç</Text>
          </Pressable>
        </View>
      ) : null}

      {on ? (
        <>
          <View style={styles.field}>
            <Text style={styles.label}>Plan hatırlatması</Text>
            <View style={styles.chips}>
              {PLAN_LEAD_OPTIONS.map(option => (
                <Chip
                  key={option}
                  label={leadLabel(option)}
                  selected={preferences.planLead === option}
                  onPress={() => set({ planLead: option })}
                />
              ))}
            </View>
            <Text style={styles.caption}>Yalnız saatli planlar için; tamamladığın planlar hatırlatılmaz.</Text>
            {supportsExactAlarmSetting ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => void openExactAlarmSettings()}
                style={styles.exactLink}
              >
                <Ionicons name="alarm-outline" size={18} color={mobileTheme.colors.primaryDeep} />
                <Text style={styles.exactText}>Geç geliyorsa: Alarmlar ve hatırlatıcılar iznini aç</Text>
              </Pressable>
            ) : null}
          </View>

          <ListRow
            icon="moon-outline"
            title="Akşam hatırlatması"
            subtitle="Günün kayıtlarını girmek için tek bir hatırlatma"
            trailing={
              <Switch
                accessibilityLabel="Akşam hatırlatması"
                value={preferences.evening.enabled}
                onValueChange={value => set({ evening: { ...preferences.evening, enabled: value } })}
                trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
                thumbColor={mobileTheme.colors.surface}
              />
            }
          />
          {preferences.evening.enabled ? (
            <View style={styles.row}>
              <TimeStepper
                label="Saat"
                value={preferences.evening.minute}
                onChange={minute => set({ evening: { ...preferences.evening, minute } })}
              />
            </View>
          ) : null}

          <ListRow
            icon="calendar-outline"
            title="Haftalık gözden geçirme"
            subtitle={`Pazar günleri · ${formatMinute(preferences.weeklyReview.minute)}`}
            trailing={
              <Switch
                accessibilityLabel="Haftalık gözden geçirme hatırlatması"
                value={preferences.weeklyReview.enabled}
                onValueChange={value => set({ weeklyReview: { ...preferences.weeklyReview, enabled: value } })}
                trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
                thumbColor={mobileTheme.colors.surface}
              />
            }
          />
          {preferences.weeklyReview.enabled ? (
            <View style={styles.row}>
              <TimeStepper
                label="Hatırlatma saati"
                value={preferences.weeklyReview.minute}
                onChange={minute => set({ weeklyReview: { ...preferences.weeklyReview, minute } })}
              />
            </View>
          ) : null}

          <ListRow
            icon="bed-outline"
            title="Sessiz saatler"
            subtitle="Bu aralıkta plan hatırlatması gelmez"
            trailing={
              <Switch
                accessibilityLabel="Sessiz saatler"
                value={preferences.quiet.enabled}
                onValueChange={value => set({ quiet: { ...preferences.quiet, enabled: value } })}
                trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
                thumbColor={mobileTheme.colors.surface}
              />
            }
          />
          {preferences.quiet.enabled ? (
            <View style={styles.row}>
              <TimeStepper
                label="Başlangıç"
                value={preferences.quiet.start}
                onChange={start => set({ quiet: { ...preferences.quiet, start } })}
              />
              <TimeStepper
                label="Bitiş"
                value={preferences.quiet.end}
                onChange={end => set({ quiet: { ...preferences.quiet, end } })}
              />
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 12 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  row: { flexDirection: "row", gap: 12 },
  blocked: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  blockedText: { ...mobileTheme.type.label, flex: 1, minWidth: 180, color: mobileTheme.colors.textSecondary },
  exactLink: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: mobileTheme.touchTarget.min },
  exactText: { ...mobileTheme.type.label, flex: 1, color: mobileTheme.colors.primaryDeep },
  settingsLink: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 8 },
  settingsLinkText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
}));

function formatMinute(minute: number): string {
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}
