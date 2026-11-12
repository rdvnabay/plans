import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { formatMoney } from "../api";
import { mobileTheme, themedStyles } from "@/theme";

type BudgetPaceProps = {
  spentAmount?: number;
  totalBudget?: number;
  daysPassed?: number;
  totalDays?: number;
};

/**
 * Aylık bütçe harcama temposu (pace/burn rate) ve kalan bütçe takip kartı.
 * Gerçek gelir ve harcamalara dayanır.
 */
export function BudgetPaceCard({ spentAmount = 0, totalBudget = 0, daysPassed, totalDays }: BudgetPaceProps) {
  const now = new Date();
  const currentDaysPassed = daysPassed ?? now.getDate();
  const currentTotalDays = totalDays ?? new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

  const remainingBudget = totalBudget - spentAmount;
  const spentPercent = totalBudget > 0 ? Math.min(Math.round((spentAmount / totalBudget) * 100), 100) : 0;
  const timePercent = Math.round((currentDaysPassed / currentTotalDays) * 100);
  const isAhead = spentPercent <= timePercent;
  const daysLeft = Math.max(0, currentTotalDays - currentDaysPassed);
  const dailyPace = daysLeft > 0 && remainingBudget > 0 ? Math.round(remainingBudget / daysLeft) : 0;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="speedometer-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Harcama Temposu</Text>
            <Text style={styles.cardSubtitle}>
              Ayın {currentDaysPassed}. günü • {daysLeft} gün kaldı
            </Text>
          </View>
        </View>

        {totalBudget > 0 && (
          <View style={[styles.statusBadge, isAhead ? styles.badgeSuccess : styles.badgeWarning]}>
            <Ionicons
              name={isAhead ? "shield-checkmark" : "warning"}
              size={12}
              color={isAhead ? mobileTheme.colors.success : mobileTheme.colors.warning}
            />
            <Text style={[styles.statusText, isAhead ? styles.textSuccess : styles.textWarning]}>
              {isAhead ? "Dengeli" : "Hızlı"}
            </Text>
          </View>
        )}
      </View>

      {/* İlerleme Çubukları & İstatistik */}
      <View style={styles.metricsContainer}>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Harcanan Bütçe</Text>
          <Text style={styles.metricValue}>
            {formatMoney(spentAmount)} {totalBudget > 0 ? `/ ${formatMoney(totalBudget)}` : ""}
          </Text>
        </View>

        {totalBudget > 0 && (
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${spentPercent}%` }, !isAhead && styles.fillWarning]} />
          </View>
        )}

        <View style={styles.footerRow}>
          <Text style={styles.footerSubText}>
            {totalBudget > 0 ? `Bütçenin %${spentPercent}'i kullanıldı` : "Toplam bütçe henüz tanımlanmadı"}
          </Text>
          {dailyPace > 0 && (
            <Text style={styles.footerPaceText}>
              Günlük önerilen: <Text style={styles.paceBold}>{formatMoney(dailyPace)}</Text>
            </Text>
          )}
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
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
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeSuccess: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeWarning: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  statusText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
  },
  textSuccess: {
    color: mobileTheme.colors.success,
  },
  textWarning: {
    color: mobileTheme.colors.warning,
  },
  metricsContainer: {
    gap: 8,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  metricValue: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 3,
  },
  fillWarning: {
    backgroundColor: mobileTheme.colors.warning,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
  },
  footerSubText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  footerPaceText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  paceBold: {
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
