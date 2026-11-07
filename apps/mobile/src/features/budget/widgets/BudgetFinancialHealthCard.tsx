import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type RuleSegment = {
  key: string;
  name: string;
  currentPercent: number;
  targetPercent: number;
  color: string;
};

const SEGMENTS: RuleSegment[] = [
  {
    key: "needs",
    name: "Zorunlu İhtiyaçlar",
    currentPercent: 48,
    targetPercent: 50,
    color: mobileTheme.colors.primary,
  },
  { key: "wants", name: "Kişisel İstekler", currentPercent: 24, targetPercent: 30, color: mobileTheme.colors.accent },
  {
    key: "savings",
    name: "Birikim & Tasarruf",
    currentPercent: 28,
    targetPercent: 20,
    color: mobileTheme.colors.success,
  },
];

/**
 * 50/30/20 kuralı analizi ve finansal sağlık skoru kartı.
 */
export function BudgetFinancialHealthCard() {
  const healthScore = 84;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Sağlık Skoru */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="fitness-outline" size={18} color={mobileTheme.colors.success} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Finansal Sağlık Skoru</Text>
            <Text style={styles.cardSubtitle}>50/30/20 bütçe kuralı dengesi</Text>
          </View>
        </View>

        <View style={styles.scoreBadge}>
          <Text style={styles.scoreText}>{healthScore}/100</Text>
        </View>
      </View>

      {/* 3'lü Segment Çubuğu */}
      <View style={styles.barContainer}>
        {SEGMENTS.map(seg => (
          <View key={seg.key} style={[styles.segment, { flex: seg.currentPercent, backgroundColor: seg.color }]} />
        ))}
      </View>

      {/* 3 Kural Kırılımı */}
      <View style={styles.segmentsList}>
        {SEGMENTS.map(seg => (
          <View key={seg.key} style={styles.segmentRow}>
            <View style={styles.segmentTitleRow}>
              <View style={[styles.dot, { backgroundColor: seg.color }]} />
              <Text style={styles.segmentName}>{seg.name}</Text>
            </View>
            <View style={styles.segmentValueRow}>
              <Text style={styles.currentPercent}>%{seg.currentPercent}</Text>
              <Text style={styles.targetPercent}>/ %{seg.targetPercent} hedef</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Alt Değerlendirme */}
      <View style={styles.footerRow}>
        <Ionicons name="sparkles" size={14} color={mobileTheme.colors.accent} />
        <Text style={styles.footerText}>
          Tasarruf oranın hedefi aştı (%28). Harika bir finansal disiplin sergiliyorsun!
        </Text>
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
    backgroundColor: mobileTheme.colors.surfaceRaised,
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
  scoreBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
  },
  scoreText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.success,
  },
  barContainer: {
    flexDirection: "row",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    gap: 2,
  },
  segment: {
    height: "100%",
  },
  segmentsList: {
    gap: 8,
  },
  segmentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  segmentTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  segmentName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.text,
  },
  segmentValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  currentPercent: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  targetPercent: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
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
}));
