import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BookAnnualChallengeCardProps = {
  completedBooks?: number;
  totalGoalBooks?: number;
  year?: number;
};

export function BookAnnualChallengeCard({
  completedBooks = 0,
  totalGoalBooks = 0,
  year = new Date().getFullYear(),
}: BookAnnualChallengeCardProps) {
  const hasGoal = totalGoalBooks > 0;
  const percent = hasGoal ? Math.min(Math.round((completedBooks / totalGoalBooks) * 100), 100) : 0;
  const remaining = Math.max(0, totalGoalBooks - completedBooks);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Rozet */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="trophy" size={18} color={mobileTheme.colors.accentText} />
          </View>
          <View style={styles.titleTextGroup}>
            <Text style={styles.cardTitle}>{year} Okuma Hedefi</Text>
            <Text style={styles.cardSubtitle}>Yıllık kitap yolculuğu</Text>
          </View>
        </View>

        <View style={[styles.badge, styles.badgeNormal]}>
          <Ionicons name="alert-circle-outline" size={13} color={mobileTheme.colors.warning} />
          <Text style={[styles.badgeText, { color: mobileTheme.colors.warning }]}>Hedef API Desteği Yok</Text>
        </View>
      </View>

      {/* Ana Metrik Alanı */}
      <View style={styles.metricRow}>
        <View style={styles.largeMetricBlock}>
          <Text style={styles.mainNumber}>
            {completedBooks}
            {hasGoal ? (
              <Text style={styles.mainUnit}> / {totalGoalBooks} kitap</Text>
            ) : (
              <Text style={styles.mainUnit}> biten kitap</Text>
            )}
          </Text>
          <Text style={styles.metricDescription}>
            {hasGoal
              ? remaining === 0
                ? `${year} hedefine ulaşıldı! 🏆`
                : `Yıl sonuna kadar ${remaining} kitap daha hedefe ulaştırır`
              : "Yıllık okuma hedefi belirleme uç noktası API üzerinde henüz aktif değil."}
          </Text>
        </View>

        {hasGoal ? (
          <View style={styles.percentPill}>
            <Text style={styles.percentValue}>%{percent}</Text>
            <Text style={styles.percentLabel}>tamamlandı</Text>
          </View>
        ) : null}
      </View>

      {/* İlerleme Çubuğu */}
      {hasGoal ? (
        <View style={styles.progressContainer}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${percent}%` }]} />
          </View>
        </View>
      ) : null}

      {/* Alt Mikro İstatistikler */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="book-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Tamamlanan: <Text style={styles.footerValue}>{completedBooks} kitap</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="information-circle-outline" size={14} color={mobileTheme.colors.warning} />
          <Text style={styles.footerText}>
            Hedef API: <Text style={styles.footerNotice}>Sunucu desteği yok</Text>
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
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleGroup: {
    flex: 1,
    minWidth: 160,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  titleTextGroup: {
    flex: 1,
    minWidth: 0,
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
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: "100%",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    flexShrink: 1,
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  metricRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  largeMetricBlock: {
    flex: 1,
    gap: 4,
  },
  mainNumber: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  mainUnit: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.textMuted,
  },
  metricDescription: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  percentPill: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.lg,
  },
  percentValue: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.primary,
  },
  percentLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  progressContainer: {
    gap: 8,
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 5,
  },
  footerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  footerText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  footerValue: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  footerNotice: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.warning,
  },
  footerDivider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));
