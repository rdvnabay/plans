import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BookAnnualChallengeCardProps = {
  completedBooks?: number;
  totalGoalBooks?: number;
  year?: number;
};

export function BookAnnualChallengeCard({
  completedBooks = 18,
  totalGoalBooks = 25,
  year = 2026,
}: BookAnnualChallengeCardProps) {
  const percent = Math.min(Math.round((completedBooks / Math.max(totalGoalBooks, 1)) * 100), 100);
  const remaining = Math.max(0, totalGoalBooks - completedBooks);
  // Yılın 11. ayındayız (Kasım), hedefe göre oran
  const isAhead = completedBooks >= (totalGoalBooks / 12) * 11;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Rozet */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="trophy" size={18} color={mobileTheme.colors.accent} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{year} Okuma Hedefi</Text>
            <Text style={styles.cardSubtitle}>Yıllık kitap yolculuğu</Text>
          </View>
        </View>

        <View style={[styles.badge, isAhead ? styles.badgeSuccess : styles.badgeNormal]}>
          <Ionicons
            name={isAhead ? "trending-up" : "hourglass-outline"}
            size={13}
            color={isAhead ? mobileTheme.colors.success : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.badgeText, isAhead && styles.badgeTextSuccess]}>
            {isAhead ? "2 Kitap Öndesin" : "Hedefe Doğru"}
          </Text>
        </View>
      </View>

      {/* Ana Metrik Alanı */}
      <View style={styles.metricRow}>
        <View style={styles.largeMetricBlock}>
          <Text style={styles.mainNumber}>
            {completedBooks}
            <Text style={styles.mainUnit}> / {totalGoalBooks} kitap</Text>
          </Text>
          <Text style={styles.metricDescription}>
            {remaining === 0
              ? `${year} hedefine ulaşıldı! 🏆`
              : `Yıl sonuna kadar ${remaining} kitap daha hedefe ulaştırır`}
          </Text>
        </View>

        <View style={styles.percentPill}>
          <Text style={styles.percentValue}>%{percent}</Text>
          <Text style={styles.percentLabel}>tamamlandı</Text>
        </View>
      </View>

      {/* İlerleme Çubuğu */}
      <View style={styles.progressContainer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Alt Mikro İstatistikler */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="book-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Ortalama: <Text style={styles.footerValue}>1.6 kitap/ay</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="calendar-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Kalan Süre: <Text style={styles.footerValue}>54 gün</Text>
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
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  badgeTextSuccess: {
    color: mobileTheme.colors.success,
  },
  metricRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  largeMetricBlock: {
    flex: 1,
  },
  mainNumber: {
    fontSize: 32,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    letterSpacing: -0.5,
  },
  mainUnit: {
    fontSize: 16,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  metricDescription: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  percentPill: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
  },
  percentValue: {
    fontSize: 20,
    fontWeight: "800",
    color: mobileTheme.colors.accent,
  },
  percentLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
  },
  progressContainer: {
    gap: 6,
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 5,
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
    fontSize: 11,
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
