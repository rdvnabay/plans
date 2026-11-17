import { Text, View } from "react-native";
import type { PrayerScheduleItem, PrayerTimeId } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

type PrayerScheduleListProps = {
  items: readonly PrayerScheduleItem[];
  activePrayerId: PrayerTimeId;
};

/** 5 vakit namazın başlangıç-bitiş saatlerini ve akış sürelerini listeler. */
export function PrayerScheduleList({ items, activePrayerId }: PrayerScheduleListProps) {
  return (
    <View style={styles.scheduleSection}>
      <View style={styles.scheduleHeader}>
        <Text style={styles.scheduleTitle}>5 Vakit Namaz Saat &amp; Süreleri</Text>
        <View style={styles.testBadge}>
          <Text style={styles.testBadgeText}>Test verisi</Text>
        </View>
      </View>

      <View style={styles.scheduleList}>
        {items.map(item => {
          const isActive = item.id === activePrayerId;
          return (
            <View key={item.id} style={[styles.scheduleRow, isActive && styles.scheduleRowActive]}>
              <View style={styles.scheduleNameCol}>
                <View style={[styles.dot, isActive && styles.dotActive]} />
                <Text style={[styles.scheduleName, isActive && styles.scheduleNameActive]}>{item.name}</Text>
              </View>
              <Text style={[styles.scheduleRange, isActive && styles.scheduleRangeActive]}>
                {item.time} – {item.endTime}
              </Text>
              <View style={[styles.durationPill, isActive && styles.durationPillActive]}>
                <Text style={[styles.durationText, isActive && styles.durationTextActive]}>
                  {item.durationMinutes} dk
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  scheduleSection: { gap: mobileTheme.spacing.xs },
  scheduleHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  scheduleTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  testBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.warningSoft,
  },
  testBadgeText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.text },
  scheduleList: { gap: 6 },
  scheduleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  scheduleRowActive: { backgroundColor: mobileTheme.colors.primarySoft, borderColor: mobileTheme.colors.primary },
  scheduleNameCol: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1, minWidth: 80 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: mobileTheme.colors.border },
  dotActive: { backgroundColor: mobileTheme.colors.primary },
  scheduleName: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  scheduleNameActive: { color: mobileTheme.colors.primaryDeep },
  scheduleRange: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  scheduleRangeActive: { color: mobileTheme.colors.primaryDeep },
  durationPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  durationPillActive: { borderColor: mobileTheme.colors.primary },
  durationText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  durationTextActive: { color: mobileTheme.colors.primaryDeep },
}));
