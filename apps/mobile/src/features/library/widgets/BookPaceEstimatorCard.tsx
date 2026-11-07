import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BookPaceEstimatorCardProps = {
  currentBookTitle?: string;
  remainingPages?: number;
  averageSpeedMinutesPerPage?: number;
  estimatedDaysToFinish?: number;
};

export function BookPaceEstimatorCard({
  currentBookTitle = "Dune",
  remainingPages = 396,
  averageSpeedMinutesPerPage = 1.7,
  estimatedDaysToFinish = 6,
}: BookPaceEstimatorCardProps) {
  const remainingHours = Math.round((remainingPages * averageSpeedMinutesPerPage) / 60);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="speedometer-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Okuma Hızı & Tahmin</Text>
            <Text style={styles.cardSubtitle}>Kişisel tempona göre öngörü</Text>
          </View>
        </View>

        <View style={styles.speedBadge}>
          <Text style={styles.speedText}>{averageSpeedMinutesPerPage} dk/sf</Text>
        </View>
      </View>

      {/* 2'li Metrik Karosu */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricCell}>
          <Text style={styles.cellLabel}>Kalan Tahmini Süre</Text>
          <Text style={styles.cellNumber}>
            ~{remainingHours} <Text style={styles.cellUnit}>saat</Text>
          </Text>
          <Text style={styles.cellSub}>{remainingPages} sayfa için</Text>
        </View>

        <View style={styles.metricCell}>
          <Text style={styles.cellLabel}>Tahmini Bitiş</Text>
          <Text style={styles.cellNumber}>
            {estimatedDaysToFinish} <Text style={styles.cellUnit}>gün sonra</Text>
          </Text>
          <Text style={styles.cellSub}>14 Kasım 2026</Text>
        </View>
      </View>

      {/* Akıllı İpucu Kutusu */}
      <View style={styles.insightBox}>
        <Ionicons name="sparkles" size={16} color={mobileTheme.colors.primary} />
        <Text style={styles.insightText}>
          Günde ortalama <Text style={styles.boldText}>25 sayfa</Text> okumayı sürdürürsen,{" "}
          <Text style={styles.boldText}>“{currentBookTitle}”</Text> planlanan tarihten önce tamamlanacak!
        </Text>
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
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  speedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  speedText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  metricsGrid: {
    flexDirection: "row",
    gap: 10,
  },
  metricCell: {
    flex: 1,
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
    gap: 3,
  },
  cellLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  cellNumber: {
    ...mobileTheme.type.body,
    fontSize: 18,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  cellUnit: {
    fontSize: 12,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  cellSub: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textSecondary,
  },
  insightBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: `${mobileTheme.colors.primary}0D`,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: `${mobileTheme.colors.primary}26`,
  },
  insightText: {
    ...mobileTheme.type.caption,
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: mobileTheme.colors.text,
  },
  boldText: {
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
