import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type IslamPrayerStreakCardProps = {
  currentStreak?: number;
  bestStreak?: number;
  monthlyCompletedDays?: number;
};

export function IslamPrayerStreakCard({
  currentStreak = 14,
  bestStreak = 42,
  monthlyCompletedDays = 26,
}: IslamPrayerStreakCardProps) {
  const daysOfWeek = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];
  // 4 hafta x 7 gün = 28 günlük vakit kılınma yoğunluğu (0: boş, 1: kısmi, 2: 5 vakit tam)
  const matrixData = [
    [2, 2, 2, 1, 2, 2, 2],
    [2, 2, 1, 2, 2, 2, 2],
    [2, 2, 2, 2, 2, 2, 2],
    [2, 2, 2, 2, 2, 2, 2],
  ];

  return (
    <Card style={styles.card}>
      {/* Üst Kısım */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flame" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Namaz Devamlılığı & Seri</Text>
            <Text style={styles.cardSubtitle}>Son 4 haftalık ibadet ritmin</Text>
          </View>
        </View>

        <View style={styles.streakBadge}>
          <Text style={styles.streakFire}>🔥</Text>
          <Text style={styles.streakCount}>{currentStreak} Gün</Text>
        </View>
      </View>

      {/* 28 Günlük Matris */}
      <View style={styles.matrixContainer}>
        {/* Gün Başlıkları */}
        <View style={styles.daysRow}>
          {daysOfWeek.map((day, idx) => (
            <Text key={idx} style={styles.dayLabel}>
              {day}
            </Text>
          ))}
        </View>

        {/* 4 Satır (Haftalar) */}
        {matrixData.map((week, wIdx) => (
          <View key={wIdx} style={styles.weekRow}>
            {week.map((val, dIdx) => (
              <View
                key={dIdx}
                style={[
                  styles.dot,
                  val === 0 && styles.dotEmpty,
                  val === 1 && styles.dotLight,
                  val === 2 && styles.dotActive,
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Alt Göstergeler */}
      <View style={styles.footerRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Bu Ay Tam</Text>
          <Text style={styles.statValue}>{monthlyCompletedDays} Gün</Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>En Uzun Seri</Text>
          <Text style={styles.statValue}>{bestStreak} Gün</Text>
        </View>
        <View style={styles.footerDivider} />
        {/* Lejant */}
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, styles.dotEmpty]} />
            <Text style={styles.legendText}>Eksik</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, styles.dotActive]} />
            <Text style={styles.legendText}>5 Vakit Tam</Text>
          </View>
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
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.primary}18`,
  },
  streakFire: {
    fontSize: 14,
  },
  streakCount: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  matrixContainer: {
    gap: 6,
    paddingVertical: 4,
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  dayLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    width: 28,
    textAlign: "center",
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  dot: {
    width: 28,
    height: 20,
    borderRadius: 6,
  },
  dotEmpty: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  dotLight: {
    backgroundColor: `${mobileTheme.colors.primary}4D`,
  },
  dotActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  statBox: {
    gap: 2,
  },
  statLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  statValue: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  footerDivider: {
    width: 1,
    height: 18,
    backgroundColor: mobileTheme.colors.border,
  },
  legendContainer: {
    gap: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendBox: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  legendText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
}));
