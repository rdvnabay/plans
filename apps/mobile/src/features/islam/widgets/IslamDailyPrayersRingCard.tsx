import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PRAYER_TIME_DEFINITIONS, toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { emptyPrayerDay, usePrayerMonth, useSavePrayerDay, type PrayerKey } from "@/features/islam/api";
import { usePrayerTestSchedule } from "@/features/islam/prayerScheduleStore";
import { mobileTheme, themedStyles } from "@/theme";

export function IslamDailyPrayersRingCard() {
  const todayDate = new Date();
  const todayKey = toDateKey(todayDate);
  const prayerMonth = usePrayerMonth(todayDate);
  const savePrayer = useSavePrayerDay(todayDate);
  const schedule = usePrayerTestSchedule();

  const todayRecord = prayerMonth.data?.find(item => item.date.slice(0, 10) === todayKey);

  const getIsDone = (key: PrayerKey) => Boolean(todayRecord?.[key]);

  const togglePrayer = (key: PrayerKey) => {
    if (prayerMonth.data === undefined) {
      if (prayerMonth.isError) void prayerMonth.refetch();
      return;
    }
    const nextVal = !getIsDone(key);
    const payload = {
      ...(todayRecord ?? emptyPrayerDay(todayKey)),
      date: todayKey,
      [key]: nextVal,
    };
    savePrayer.mutate(payload);
  };

  const completedCount = PRAYER_TIME_DEFINITIONS.filter(p => getIsDone(p.fardField)).length;
  const percent = Math.round((completedCount / PRAYER_TIME_DEFINITIONS.length) * 100);
  const allCompleted = completedCount === PRAYER_TIME_DEFINITIONS.length;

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
            {completedCount}/{PRAYER_TIME_DEFINITIONS.length} Farz
          </Text>
        </View>
      </View>

      {/* 5 Vakit Dairesel Butonlar */}
      <View style={styles.prayersRow}>
        {PRAYER_TIME_DEFINITIONS.map(p => {
          const isDone = getIsDone(p.fardField);
          const time = schedule.times[p.id];
          return (
            <Pressable
              key={p.id}
              style={[styles.prayerCol, isDone && styles.prayerColDone]}
              onPress={() => togglePrayer(p.fardField)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
              accessibilityLabel={`${p.name} namazı (${time}) farzını işaretle`}
            >
              <View style={[styles.checkCircle, isDone && styles.checkCircleDone]}>
                <Ionicons
                  name={isDone ? "checkmark" : "ellipse-outline"}
                  size={16}
                  color={isDone ? mobileTheme.colors.onPrimary : mobileTheme.colors.textMuted}
                />
              </View>
              <Text style={[styles.prayerName, isDone && styles.prayerNameDone]}>{p.name}</Text>
              <Text style={styles.prayerTime}>{time}</Text>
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
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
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
    backgroundColor: mobileTheme.colors.successSoft,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeText: {
    ...mobileTheme.type.captionStrong,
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
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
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
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  prayerNameDone: {
    color: mobileTheme.colors.primary,
  },
  prayerTime: {
    ...mobileTheme.type.caption,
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
}));
