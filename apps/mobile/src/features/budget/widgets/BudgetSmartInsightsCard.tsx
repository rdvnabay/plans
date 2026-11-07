import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type InsightProps = {
  title?: string;
  category?: string;
  anomalyText?: string;
  recommendation?: string;
};

/**
 * Akıllı harcama anomali uyarısı ve bütçe optimizasyon tavsiye kartı.
 */
export function BudgetSmartInsightsCard({
  title = "Yeme-İçme Harcama Anomalisi",
  category = "YEMEK",
  anomalyText = "Dışarıda yemek harcaman bu hafta geçen haftaya göre %35 arttı (toplam 1.850 ₺).",
  recommendation = "Önümüzdeki 3 gün evde yemek hazırlamak, ay sonu hedefini 650 ₺ fazlasıyla yakalamanı sağlayacaktır.",
}: InsightProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return (
      <Card style={styles.cardDismissed}>
        <Text style={styles.dismissedText}>İpucu arşivlendi.</Text>
        <Pressable accessibilityLabel="İpucunu geri al" accessibilityRole="button" onPress={() => setDismissed(false)}>
          <Text style={styles.undoText}>Geri Al</Text>
        </Pressable>
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Kategori */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={styles.iconBadge}>
            <Ionicons name="bulb-outline" size={16} color={mobileTheme.colors.accent} />
          </View>
          <View>
            <Text style={styles.cardTag}>{category} • AKILLI TAVSİYE</Text>
            <Text style={styles.cardTitle}>{title}</Text>
          </View>
        </View>

        <Pressable
          accessibilityLabel="İpucunu gizle"
          accessibilityRole="button"
          style={({ pressed }) => [styles.closeBtn, pressed && styles.btnPressed]}
          onPress={() => setDismissed(true)}
        >
          <Ionicons name="close" size={16} color={mobileTheme.colors.textMuted} />
        </Pressable>
      </View>

      {/* Anomali Uyarısı */}
      <View style={styles.anomalyBox}>
        <Ionicons name="alert-circle-outline" size={16} color={mobileTheme.colors.accent} style={styles.alertIcon} />
        <Text style={styles.anomalyText}>{anomalyText}</Text>
      </View>

      {/* Çözüm & Tavsiye */}
      <View style={styles.solutionBox}>
        <Text style={styles.solutionTitle}>ÖNERİLEN AKSİYON</Text>
        <Text style={styles.solutionText}>{recommendation}</Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 12,
  },
  cardDismissed: {
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dismissedText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  undoText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTag: {
    ...mobileTheme.type.label,
    fontSize: 9,
    letterSpacing: 0.8,
    color: mobileTheme.colors.accent,
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPressed: {
    opacity: 0.7,
  },
  anomalyBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
  },
  alertIcon: {
    marginTop: 2,
  },
  anomalyText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    lineHeight: 18,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  solutionBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    gap: 4,
    borderLeftWidth: 3,
    borderLeftColor: mobileTheme.colors.primary,
  },
  solutionTitle: {
    ...mobileTheme.type.label,
    fontSize: 10,
    letterSpacing: 0.5,
    color: mobileTheme.colors.primary,
  },
  solutionText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    lineHeight: 17,
    color: mobileTheme.colors.textSecondary,
  },
}));
