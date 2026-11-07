import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SafeSpendProps = {
  dailyLimit?: number;
  spentToday?: number;
};

/**
 * Günlük serbestçe harcanabilir güvenli limit (Safe-to-Spend) kartı.
 */
export function BudgetDailySafeSpendCard({ dailyLimit = 720, spentToday = 180 }: SafeSpendProps) {
  const remainingToday = Math.max(0, dailyLimit - spentToday);
  const percentUsed = Math.min(Math.round((spentToday / dailyLimit) * 100), 100);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Rozet */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="card-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günlük Harcama Limiti</Text>
            <Text style={styles.cardSubtitle}>Sabit giderler & tasarruf düşüldükten sonra</Text>
          </View>
        </View>

        <View style={styles.safeBadge}>
          <Ionicons name="shield-checkmark-outline" size={12} color={mobileTheme.colors.success} />
          <Text style={styles.safeText}>Güvenli</Text>
        </View>
      </View>

      {/* Büyük Tutar */}
      <View style={styles.amountBox}>
        <View style={styles.amountRow}>
          <Text style={styles.amountValue}>{remainingToday.toLocaleString("tr-TR")} ₺</Text>
          <Text style={styles.amountLabel}>bugün kalan limit</Text>
        </View>
        <Text style={styles.spentInfo}>
          Bugün harcanan: <Text style={styles.spentBold}>{spentToday.toLocaleString("tr-TR")} ₺</Text> /{" "}
          {dailyLimit.toLocaleString("tr-TR")} ₺
        </Text>
      </View>

      {/* Günlük İlerleme Çubuğu */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percentUsed}%` }]} />
      </View>

      {/* Alt Bilgi */}
      <View style={styles.footerRow}>
        <Ionicons name="sparkles" size={13} color={mobileTheme.colors.accent} />
        <Text style={styles.footerText}>
          Bu tempoyla devam edersen ay sonu <Text style={styles.footerBold}>+2.400 ₺ ekstra tasarruf</Text> öngörülüyor.
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 12,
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
  safeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  safeText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.success,
  },
  amountBox: {
    gap: 2,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  amountValue: {
    ...mobileTheme.type.heading,
    fontSize: 26,
    lineHeight: 30,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  amountLabel: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  spentInfo: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  spentBold: {
    color: mobileTheme.colors.text,
    fontWeight: "600",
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
    gap: 6,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    flex: 1,
  },
  footerBold: {
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
}));
