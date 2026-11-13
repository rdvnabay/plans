import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { formatDurationCompact, toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { useLanguagePractices, useLanguageProfiles, weekSkills } from "@/features/language";
import { mobileTheme, themedStyles } from "@/theme";

/** Pano: seçili dilin seviyesi ve bu haftaki pratik süresi. */
export function DashboardLanguageCard() {
  const profiles = useLanguageProfiles();
  const profile = profiles.data?.[0];
  const practices = useLanguagePractices(profile?.languageCode);
  const week = useMemo(
    () => (practices.data ? weekSkills(practices.data, toDateKey(new Date())) : null),
    [practices.data]
  );

  const failed = profiles.isError || practices.isError;
  const loading = profiles.isPending || (profile !== undefined && practices.isPending);
  const offline = profiles.fetchStatus === "paused" || practices.fetchStatus === "paused";
  const hasWeek = week !== null && week.total > 0;
  const area = profile
    ? [profile.languageName, profile.currentLevel].filter(Boolean).join(" ").toLocaleUpperCase("tr-TR")
    : "DİL ÖĞRENME";
  const total = failed
    ? "Yüklenemedi"
    : hasWeek
      ? formatDurationCompact(week.total)
      : loading
        ? "Yükleniyor…"
        : "Henüz pratik yok";
  const detail = failed
    ? "Bağlantını kontrol edip yeniden dene"
    : profile
      ? week && week.count > 0
        ? `Bu hafta ${week.days} gün · ${week.count} pratik`
        : "Bu hafta henüz pratik yapmadın"
      : offline
        ? "Çevrimdışısın; bağlantı gelince güncellenir"
        : "Öğrenmek istediğin dili ekle";

  const action = failed
    ? {
        label: "Yeniden dene",
        icon: "refresh" as const,
        onPress: () => {
          void profiles.refetch();
          void practices.refetch();
        },
      }
    : profile
      ? { label: "Pratik kaydet", icon: "flash-outline" as const, onPress: () => router.push("/language") }
      : { label: "Dil ekle", icon: "add" as const, onPress: () => router.push("/language") };

  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          profile ? `${profile.languageName}, ${total}, ${detail}. Dil alanına git` : "Dil öğrenme alanına git"
        }
        onPress={() => router.push("/language")}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
      >
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <Ionicons name="language-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>BU HAFTA</Text>
          </View>
        </View>

        <View style={styles.infoWrap}>
          <Text style={styles.areaTitle} numberOfLines={1}>
            {area}
          </Text>
          <Text style={[styles.total, hasWeek && styles.totalNumeric]} numberOfLines={1}>
            {total}
          </Text>
          <Text style={styles.detail} numberOfLines={2}>
            {detail}
          </Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action.label}
        onPress={action.onPress}
        style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
      >
        <Ionicons name={action.icon} size={14} color={mobileTheme.colors.primary} />
        <Text style={styles.actionBtnText}>{action.label}</Text>
      </Pressable>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    flex: 1,
    padding: 14,
    justifyContent: "space-between",
    minHeight: 180,
  },
  pressable: {
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    letterSpacing: 0.6,
    color: mobileTheme.colors.primary,
  },
  infoWrap: {
    gap: 2,
  },
  areaTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  total: {
    ...mobileTheme.type.bodyStrong,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  totalNumeric: {
    fontVariant: ["tabular-nums"],
  },
  detail: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  actionBtn: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionBtnText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
