import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type LevelCount = {
  level: string;
  count: number;
  color: string;
};

const LEVELS: LevelCount[] = [
  { level: "A1/A2", count: 600, color: mobileTheme.colors.success },
  { level: "B1", count: 520, color: mobileTheme.colors.primary },
  { level: "B2", count: 240, color: mobileTheme.colors.accent },
  { level: "C1", count: 60, color: mobileTheme.colors.primaryDeep },
];

/**
 * Öğrenilen toplam kelime haznesi ve CEFR seviye dağılımı kartı.
 */
export function LangVocabularyVaultCard() {
  const totalWords = LEVELS.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam Kelime */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="layers-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Kelime Haznesi</Text>
            <Text style={styles.cardSubtitle}>Aktif kelime dağarcığı</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalNumber}>{totalWords.toLocaleString("tr-TR")}</Text>
          <Text style={styles.totalLabel}>Kelime</Text>
        </View>
      </View>

      {/* Çok Segmentli Dağılım Çubuğu */}
      <View style={styles.barContainer}>
        {LEVELS.map(item => {
          const flexRatio = item.count / totalWords;
          return <View key={item.level} style={[styles.segment, { flex: flexRatio, backgroundColor: item.color }]} />;
        })}
      </View>

      {/* Seviye Etiketleri */}
      <View style={styles.legendRow}>
        {LEVELS.map(item => (
          <View key={item.level} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendLevel}>{item.level}:</Text>
            <Text style={styles.legendCount}>{item.count}</Text>
          </View>
        ))}
      </View>

      {/* Alt Kazanım Bilgisi */}
      <View style={styles.footerRow}>
        <View style={styles.gainRow}>
          <Ionicons name="trending-up-outline" size={14} color={mobileTheme.colors.success} />
          <Text style={styles.gainText}>
            Bu hafta hazneye <Text style={styles.gainBold}>+32 yeni kelime</Text> kazandırıldı.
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
  totalBadge: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  totalNumber: {
    ...mobileTheme.type.label,
    fontSize: 14,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  totalLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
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
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendLevel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  legendCount: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  footerRow: {
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  gainRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  gainText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  gainBold: {
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
}));
