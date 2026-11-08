import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type IslamPrayerCountdownCardProps = {
  currentPrayer?: string;
  nextPrayer?: string;
  remainingTime?: string;
  passedPercent?: number;
};

/**
 * Pillars & Athan esintili, vakit akışını ve sonraki vakte geri sayımı gösteren huzurlu hero kartı.
 */
export function IslamPrayerCountdownCard({
  currentPrayer = "İkindi",
  nextPrayer = "Akşam",
  remainingTime = "01:42",
  passedPercent = 65,
}: IslamPrayerCountdownCardProps) {
  return (
    <Card style={styles.card}>
      {/* Üst Vakit Durumu */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="sunny-outline" size={18} color={mobileTheme.colors.accent} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{currentPrayer} Vakti</Text>
            <Text style={styles.cardSubtitle}>Sonraki vakit: {nextPrayer}</Text>
          </View>
        </View>

        <View style={styles.countdownPill}>
          <Ionicons name="time-outline" size={13} color={mobileTheme.colors.primary} />
          <Text style={styles.countdownValue}>{remainingTime} kaldı</Text>
        </View>
      </View>

      {/* Vakit Akış Çubuğu & İkonlar */}
      <View style={styles.progressSection}>
        <View style={styles.timelineRow}>
          <Text style={styles.prayerLabel}>{currentPrayer}</Text>
          <View style={styles.midPill}>
            <Text style={styles.midPillText}>%{passedPercent} geçti</Text>
          </View>
          <Text style={styles.prayerLabel}>{nextPrayer}</Text>
        </View>

        <View style={styles.track}>
          <View style={[styles.fill, { width: `${passedPercent}%` }]} />
        </View>
      </View>

      {/* Vakit Özeti Satırı */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="location-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Konum: <Text style={styles.footerValue}>İstanbul</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="moon-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Akşam Ezânı: <Text style={styles.footerValue}>18:14</Text>
          </Text>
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
    backgroundColor: `${mobileTheme.colors.accent}18`,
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
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  countdownPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.primary}12`,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: `${mobileTheme.colors.primary}26`,
  },
  countdownValue: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  progressSection: {
    gap: 8,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  prayerLabel: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  midPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  midPillText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.accent,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  footerText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  footerValue: {
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  footerDivider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));
