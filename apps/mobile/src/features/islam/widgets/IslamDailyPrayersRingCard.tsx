import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { emptyPrayerDay, usePrayerMonth, useSavePrayerDay, type PrayerKey } from "@/features/islam/api";
import { mobileTheme, themedStyles } from "@/theme";

type PrayerConfig = {
  key: PrayerKey;
  name: string;
  time: string;
};

const PRAYERS: PrayerConfig[] = [
  { key: "fajrFard", name: "Sabah", time: "06:12" },
  { key: "dhuhrFard", name: "Öğle", time: "12:54" },
  { key: "asrFard", name: "İkindi", time: "15:42" },
  { key: "maghribFard", name: "Akşam", time: "18:14" },
  { key: "ishaFard", name: "Yatsı", time: "19:38" },
];

export function IslamDailyPrayersRingCard() {
  const todayDate = new Date();
  const todayKey = toDateKey(todayDate);
  const prayerMonth = usePrayerMonth(todayDate);
  const savePrayer = useSavePrayerDay(todayDate);

  const todayRecord = prayerMonth.data?.find(item => item.date.slice(0, 10) === todayKey);

  // Yerel önbellek: sunucu yanıtı beklenirken veya test ortamında hızlı yanıt için
  const [localFard, setLocalFard] = useState<Record<PrayerKey, boolean>>({
    fajrFard: true,
    dhuhrFard: true,
    asrFard: true,
    maghribFard: true,
    ishaFard: false,
    fajrSunnahBefore: false,
    dhuhrSunnahBefore: false,
    dhuhrSunnahAfter: false,
    asrSunnahBefore: false,
    maghribSunnahAfter: false,
    ishaSunnahBefore: false,
    ishaSunnahAfter: false,
    ishaWitr: false,
  });

  const getIsDone = (key: PrayerKey) => {
    if (todayRecord) {
      return Boolean(todayRecord[key]);
    }
    return Boolean(localFard[key]);
  };

  const togglePrayer = (key: PrayerKey) => {
    const current = getIsDone(key);
    const nextVal = !current;
    setLocalFard(prev => ({ ...prev, [key]: nextVal }));

    const payload = {
      ...(todayRecord ?? emptyPrayerDay(todayKey)),
      date: todayKey,
      [key]: nextVal,
    };
    savePrayer.mutate(payload);
  };

  const completedCount = PRAYERS.filter(p => getIsDone(p.key)).length;
  const percent = Math.round((completedCount / PRAYERS.length) * 100);
  const allCompleted = completedCount === PRAYERS.length;

  return (
    <Card style={styles.card}>
      {/* Üst Bilgi */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="sparkles" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günün 5 Vakti</Text>
            <Text style={styles.cardSubtitle}>Bugünkü farz eda durumu</Text>
          </View>
        </View>

        <View style={[styles.badge, allCompleted ? styles.badgeSuccess : styles.badgeNormal]}>
          <Ionicons
            name={allCompleted ? "checkmark-circle" : "checkmark-circle-outline"}
            size={14}
            color={allCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
          />
          <Text style={[styles.badgeText, allCompleted && styles.badgeTextSuccess]}>
            {completedCount}/{PRAYERS.length} Farz
          </Text>
        </View>
      </View>

      {/* 5 Vakit Dairesel Butonlar */}
      <View style={styles.prayersRow}>
        {PRAYERS.map(p => {
          const isDone = getIsDone(p.key);
          return (
            <Pressable
              key={p.key}
              style={[styles.prayerCol, isDone && styles.prayerColDone]}
              onPress={() => togglePrayer(p.key)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
              accessibilityLabel={`${p.name} namazı farzını işaretle`}
            >
              <View style={[styles.checkCircle, isDone && styles.checkCircleDone]}>
                <Ionicons
                  name={isDone ? "checkmark" : "ellipse-outline"}
                  size={16}
                  color={isDone ? mobileTheme.colors.onPrimary : mobileTheme.colors.textMuted}
                />
              </View>
              <Text style={[styles.prayerName, isDone && styles.prayerNameDone]}>{p.name}</Text>
              <Text style={styles.prayerTime}>{p.time}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* İlerleme Çubuğu */}
      <View style={styles.progressContainer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Alt Bilgi */}
      <View style={styles.footerRow}>
        <Ionicons name="heart-outline" size={16} color={mobileTheme.colors.textMuted} />
        <Text style={styles.footerText}>
          {allCompleted
            ? "Günün tüm farz namazları eda edildi. Rabbim kabul eylesin! 🤲"
            : `Günü tamamlamak için son ${PRAYERS.length - completedCount} vakit kaldı.`}
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  badgeSuccess: {
    backgroundColor: `${mobileTheme.colors.success}1A`,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  badgeTextSuccess: {
    color: mobileTheme.colors.success,
  },
  prayersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  prayerCol: {
    flex: 1,
    minHeight: 74,
    minWidth: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
    gap: 5,
  },
  prayerColDone: {
    borderColor: `${mobileTheme.colors.primary}4D`,
    backgroundColor: `${mobileTheme.colors.primary}0D`,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  checkCircleDone: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  prayerName: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  prayerNameDone: {
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  prayerTime: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  progressContainer: {
    gap: 4,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerText: {
    ...mobileTheme.type.caption,
    flex: 1,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 16,
  },
}));
