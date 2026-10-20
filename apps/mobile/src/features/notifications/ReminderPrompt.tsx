import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import {
  leadLabel,
  useEnableNotifications,
  useNotificationPermission,
} from "@/features/notifications/notificationPermission";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/features/notifications/notificationPreferences";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Saatli bir plan varken, bildirimler kapalıysa bir kez sorulan öneri. İzin ilk açılışta değil, değerini
 * gösterdiği bu anda istenir; "Şimdi değil" bir daha göstermez (Profil'den her zaman açılabilir).
 */
export function ReminderPrompt({ hasTimedPlan }: { hasTimedPlan: boolean }) {
  const preferences = useNotificationPreferences().data;
  const permission = useNotificationPermission().data;
  const update = useUpdateNotificationPreferences();
  const enable = useEnableNotifications();
  const [asking, setAsking] = useState(false);

  if (!hasTimedPlan || !preferences || preferences.enabled || preferences.promptDismissed || permission === "blocked")
    return null;

  const accept = async () => {
    setAsking(true);
    try {
      // İzin reddedilirse kart kapanır; tekrar sormak Profil'deki anahtarla olur.
      if (!(await enable())) update.mutate({ ...preferences, promptDismissed: true });
    } finally {
      setAsking(false);
    }
  };

  return (
    <View style={styles.card}>
      <Ionicons name="notifications-outline" size={22} color={mobileTheme.colors.primaryDeep} />
      <View style={styles.copy}>
        <Text style={styles.title}>Plan başlarken hatırlatayım mı?</Text>
        <Text style={styles.body}>
          Saatli planlarında {leadLabel(preferences.planLead).toLocaleLowerCase("tr-TR")} kısa bir bildirim. Sessiz
          saatlerde gelmez.
        </Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            disabled={asking}
            onPress={() => void accept()}
            style={[styles.primary, asking && styles.disabled]}
          >
            <Text style={styles.primaryText}>Hatırlat</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => update.mutate({ ...preferences, promptDismissed: true })}
            style={styles.secondary}
          >
            <Text style={styles.secondaryText}>Şimdi değil</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  copy: { flex: 1, gap: 4 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  body: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  actions: { flexDirection: "row", gap: 8, marginTop: 8 },
  primary: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primary,
  },
  disabled: { opacity: 0.6 },
  primaryText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  secondary: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 12 },
  secondaryText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
}));
