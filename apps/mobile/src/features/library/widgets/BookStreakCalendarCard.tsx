import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BookStreakCalendarCardProps = {
  currentStreak?: number;
  bestStreak?: number;
  monthlyReadDays?: number;
};

export function BookStreakCalendarCard({
  currentStreak = 0,
  bestStreak = 0,
  monthlyReadDays = 0,
}: BookStreakCalendarCardProps) {
  return (
    <Card style={styles.card}>
      {/* Üst Kısım */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flame" size={18} color={mobileTheme.colors.warning} />
          </View>
          <View style={styles.titleTextGroup}>
            <Text style={styles.cardTitle}>Okuma Zinciri & Seri</Text>
            <Text style={styles.cardSubtitle}>Devamlılık ve seri takibi</Text>
          </View>
        </View>

        <View style={styles.warningBadge}>
          <Text style={styles.warningBadgeText}>API Desteği Yok</Text>
        </View>
      </View>

      <View style={styles.noticeBox}>
        <Ionicons name="information-circle-outline" size={20} color={mobileTheme.colors.warning} />
        <Text style={styles.noticeText}>
          Okuma serisi (streak) ve 28 günlük alışkanlık takvimi için sunucu (API) tarafında henüz bir uç nokta
          bulunmamaktadır.
        </Text>
      </View>

      {/* Alt Göstergeler / İpuçları */}
      <View style={styles.footerRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Bu Ay Aktif</Text>
          <Text style={styles.statValue}>{monthlyReadDays > 0 ? `${monthlyReadDays} Gün` : "—"}</Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Mevcut Seri</Text>
          <Text style={styles.statValue}>{currentStreak > 0 ? `${currentStreak} Gün` : "—"}</Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>En Uzun Seri</Text>
          <Text style={styles.statValue}>{bestStreak > 0 ? `${bestStreak} Gün` : "—"}</Text>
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
    backgroundColor: mobileTheme.colors.warningSoft,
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
  warningBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.warningSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.warning,
  },
  warningBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.warning,
  },
  noticeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  noticeText: {
    flex: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  statLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  statValue: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  footerDivider: {
    width: 1,
    height: 20,
    backgroundColor: mobileTheme.colors.border,
  },
}));
