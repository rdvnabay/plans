import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BudgetPaceProps = {
  spentAmount?: number;
  totalBudget?: number;
  daysPassed?: number;
  totalDays?: number;
};

/**
 * Aylık bütçe harcama temposu (pace/burn rate) ve kalan bütçe takip kartı.
 */
export function BudgetPaceCard({
  spentAmount = 13600,
  totalBudget = 32000,
  daysPassed = 14,
  totalDays = 30,
}: BudgetPaceProps) {
  const remainingBudget = totalBudget - spentAmount;
  const spentPercent = Math.min(Math.round((spentAmount / totalBudget) * 100), 100);
  const timePercent = Math.round((daysPassed / totalDays) * 100);
  const isAhead = spentPercent <= timePercent;
  const daysLeft = totalDays - daysPassed;
  const dailyPace = daysLeft > 0 ? Math.round(remainingBudget / daysLeft) : 0;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="speedometer-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Bütçe Harcama Temposu</Text>
            <Text style={styles.cardSubtitle}>
              Ayın {daysPassed}. günü • {daysLeft} gün kaldı
            </Text>
          </View>
        </View>

        <View style={[styles.statusBadge, isAhead ? styles.badgeSuccess : styles.badgeWarning]}>
          <Ionicons
            name={isAhead ? "shield-checkmark" : "warning"}
            size={12}
            color={isAhead ? mobileTheme.colors.success : mobileTheme.colors.warning}
          />
          <Text style={[styles.statusText, isAhead ? styles.textSuccess : styles.textWarning]}>
            {isAhead ? "Güvenli Tempo" : "Hızlı Harcama"}
          </Text>
        </View>
      </View>

      {/* Kalan Bütçe Büyük Rakam */}
      <View style={styles.amountSection}>
        <View style={styles.amountRow}>
          <Text style={styles.remainingAmount}>{remainingBudget.toLocaleString("tr-TR")} ₺</Text>
          <Text style={styles.remainingLabel}>kalan bütçe</Text>
        </View>
        <Text style={styles.subtext}>
          Günde ortalama <Text style={styles.subtextBold}>{dailyPace.toLocaleString("tr-TR")} ₺</Text> harcayabilirsin.
        </Text>
      </View>

      {/* Çift Karşılaştırmalı İlerleme Çubuğu */}
      <View style={styles.progressContainer}>
        <View style={styles.barHeader}>
          <Text style={styles.barLabel}>Harcama: %{spentPercent}</Text>
          <Text style={styles.barLabel}>Zaman: %{timePercent}</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${spentPercent}%` }]} />
          {/* Zaman Gösterge Çizgisi */}
          <View style={[styles.timeMarker, { left: `${timePercent}%` }]} />
        </View>
      </View>

      {/* Alt Karşılaştırma Özeti */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Toplam Bütçe</Text>
          <Text style={styles.footerValue}>{totalBudget.toLocaleString("tr-TR")} ₺</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Harcanan</Text>
          <Text style={styles.footerValue}>{spentAmount.toLocaleString("tr-TR")} ₺</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Tasarruf Payı</Text>
          <Text style={[styles.footerValue, { color: mobileTheme.colors.success }]}>
            +{Math.round((remainingBudget / totalBudget) * 100)}%
          </Text>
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
    borderRadius: mobileTheme.radius.full,
  },
  badgeSuccess: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeWarning: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  statusText: {
    ...mobileTheme.type.label,
    fontSize: 10,
  },
  textSuccess: {
    color: mobileTheme.colors.success,
  },
  textWarning: {
    color: mobileTheme.colors.warning,
  },
  amountSection: {
    gap: 2,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  remainingAmount: {
    ...mobileTheme.type.heading,
    fontSize: 26,
    lineHeight: 32,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  remainingLabel: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  subtext: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  subtextBold: {
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
  progressContainer: {
    gap: 6,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  barLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    position: "relative",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  timeMarker: {
    position: "absolute",
    top: -2,
    bottom: -2,
    width: 3,
    backgroundColor: mobileTheme.colors.accent,
    borderRadius: 1.5,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    alignItems: "center",
    gap: 2,
  },
  footerLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  footerValue: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: mobileTheme.colors.border,
  },
}));
