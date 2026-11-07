import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type CockpitProps = {
  completionRate?: number;
  weeklyHours?: number;
  streakDays?: number;
  completedMilestones?: number;
  totalMilestones?: number;
};

/**
 * Yönetici Kokpiti (Executive Cockpit):
 * Üst düzey haftalık gelişim, odak temposu ve kilometre taşları.
 */
export function PanoExecutiveCockpitCard({
  completionRate = 78,
  weeklyHours = 34.5,
  streakDays = 14,
  completedMilestones = 18,
  totalMilestones = 23,
}: CockpitProps) {
  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Momentum Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="speedometer-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Haftalık Genel Bakış</Text>
            <Text style={styles.cardSubtitle}>Tüm alanlar kümülatif performans</Text>
          </View>
        </View>

        <View style={styles.paceBadge}>
          <Ionicons name="trending-up" size={12} color={mobileTheme.colors.success} />
          <Text style={styles.paceText}>+%{12} Tempolu</Text>
        </View>
      </View>

      {/* Büyük Başarı Göstergesi */}
      <View style={styles.scoreRow}>
        <View style={styles.scoreLeft}>
          <Text style={styles.scoreNumber}>%{completionRate}</Text>
          <Text style={styles.scoreDesc}>Haftalık Hedef Gerçekleşme Oranı</Text>
        </View>

        <View style={styles.progressRingCol}>
          <View style={styles.barBackground}>
            <View style={[styles.barActive, { width: `${completionRate}%` }]} />
          </View>
          <Text style={styles.barSub}>Haftanın 5. günündesin</Text>
        </View>
      </View>

      {/* 3'lü KPI Paneli */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiItem}>
          <Text style={styles.kpiVal}>
            {weeklyHours} <Text style={styles.kpiUnit}>sa</Text>
          </Text>
          <Text style={styles.kpiLabel}>Toplam Odak</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.kpiItem}>
          <Text style={styles.kpiVal}>
            {streakDays} <Text style={styles.kpiUnit}>gün</Text>
          </Text>
          <Text style={styles.kpiLabel}>Seri Zinciri</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.kpiItem}>
          <Text style={styles.kpiVal}>
            {completedMilestones}/{totalMilestones}
          </Text>
          <Text style={styles.kpiLabel}>Ara Hedef</Text>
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
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  paceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  paceText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.success,
  },
  scoreRow: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  scoreLeft: {
    gap: 2,
  },
  scoreNumber: {
    ...mobileTheme.type.display,
    fontSize: 34,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  scoreDesc: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  progressRingCol: {
    gap: 4,
  },
  barBackground: {
    height: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: 4,
    overflow: "hidden",
  },
  barActive: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 4,
  },
  barSub: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  kpiRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  kpiItem: {
    alignItems: "center",
    gap: 2,
    flex: 1,
  },
  kpiVal: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  kpiUnit: {
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "normal",
  },
  kpiLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: mobileTheme.colors.border,
  },
}));
