import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type GrammarBiteProps = {
  topic?: string;
  ruleTitle?: string;
  explanation?: string;
  wrongExample?: string;
  correctExample?: string;
};

/**
 * Mikro dilbilgisi ipucu, yaygın hata ve doğru kullanım kalıbı kartı.
 */
export function LangGrammarBiteCard({
  topic = "Kalıp Ayrımı",
  ruleTitle = "'Used to' vs 'Be used to'",
  explanation = "'Used to + fiil' geçmişte yapıp bıraktığımız durumları anlatırken, 'be used to + fiil-ing' ise bir duruma alışkın olduğumuzu ifade eder.",
  wrongExample = "I am used to wake up at 6 AM. ❌",
  correctExample = "I am used to waking up at 6 AM. ✅",
}: GrammarBiteProps) {
  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Kategori */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="school-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.topicText}>{topic.toUpperCase()}</Text>
            <Text style={styles.cardTitle}>{ruleTitle}</Text>
          </View>
        </View>

        <View style={styles.biteBadge}>
          <Text style={styles.biteText}>1 Dk İpucu</Text>
        </View>
      </View>

      {/* Açıklama */}
      <Text style={styles.explanationText}>{explanation}</Text>

      {/* Doğru / Yanlış Karşılaştırma Kutusu */}
      <View style={styles.comparisonBox}>
        <View style={styles.exampleRow}>
          <View style={styles.dotWrong} />
          <Text style={styles.wrongText}>{wrongExample}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.exampleRow}>
          <View style={styles.dotCorrect} />
          <Text style={styles.correctText}>{correctExample}</Text>
        </View>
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
  topicText: {
    ...mobileTheme.type.label,
    fontSize: 9,
    letterSpacing: 0.8,
    color: mobileTheme.colors.primary,
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  biteBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  biteText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  explanationText: {
    ...mobileTheme.type.body,
    fontSize: 13,
    lineHeight: 19,
    color: mobileTheme.colors.textSecondary,
  },
  comparisonBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
  },
  exampleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dotWrong: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.danger,
  },
  dotCorrect: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.success,
  },
  wrongText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.danger,
    textDecorationLine: "line-through",
  },
  correctText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.success,
    fontWeight: "600",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: mobileTheme.colors.border,
  },
}));
