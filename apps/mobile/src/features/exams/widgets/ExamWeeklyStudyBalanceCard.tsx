import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type AreaShare = {
  id: string;
  name: string;
  hours: number;
  percentage: number;
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const STUDY_AREAS: AreaShare[] = [
  {
    id: "mat",
    name: "Matematik & Geo",
    hours: 11.0,
    percentage: 38,
    color: mobileTheme.colors.primary,
    icon: "calculator-outline",
  },
  {
    id: "fen",
    name: "Fen Bilimleri",
    hours: 9.5,
    percentage: 33,
    color: mobileTheme.colors.accent,
    icon: "flask-outline",
  },
  {
    id: "tur",
    name: "Türkçe",
    hours: 5.0,
    percentage: 18,
    color: mobileTheme.colors.success,
    icon: "book-outline",
  },
  {
    id: "sos",
    name: "Sosyal Bilimler",
    hours: 3.0,
    percentage: 11,
    color: mobileTheme.colors.textMuted,
    icon: "earth-outline",
  },
];

/**
 * Haftalık Çalışma Dengesi: Branş dağılımı, toplam çalışma saati,
 * hedef oranı ve dengeli çalışma tavsiyesi.
 */
export function ExamWeeklyStudyBalanceCard({
  totalHours = 28.5,
  targetHours = 32.0,
}: {
  totalHours?: number;
  targetHours?: number;
}) {
  const percentOfGoal = Math.min(Math.round((totalHours / targetHours) * 100), 100);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam Saat */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="bar-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Haftalık Çalışma Dengesi</Text>
            <Text style={styles.cardSubtitle}>Branş bazlı saat dağılımı</Text>
          </View>
        </View>

        <View style={styles.goalBadge}>
          <Text style={styles.goalPercent}>%{percentOfGoal}</Text>
          <Text style={styles.goalLabel}>Hedefe Ulaşım</Text>
        </View>
      </View>

      {/* Büyük Çalışma Saati Özet */}
      <View style={styles.hoursBanner}>
        <View style={styles.hoursCol}>
          <Text style={styles.hoursValue}>
            {totalHours} <Text style={styles.hoursUnit}>saat</Text>
          </Text>
          <Text style={styles.hoursDesc}>Bu Hafta Tamamlanan</Text>
        </View>
        <View style={styles.hoursDivider} />
        <View style={styles.hoursCol}>
          <Text style={styles.targetValue}>
            {targetHours} <Text style={styles.hoursUnit}>saat</Text>
          </Text>
          <Text style={styles.hoursDesc}>Haftalık Hedef</Text>
        </View>
      </View>

      {/* Segmented Stacked Bar */}
      <View style={styles.barContainer}>
        <View style={styles.segmentedBar}>
          {STUDY_AREAS.map(area => (
            <View
              key={area.id}
              style={[
                styles.barSegment,
                {
                  width: `${area.percentage}%`,
                  backgroundColor: area.color,
                },
              ]}
            />
          ))}
        </View>
      </View>

      {/* Branş Detay Dağılım Listesi */}
      <View style={styles.areasGrid}>
        {STUDY_AREAS.map(area => (
          <View key={area.id} style={styles.areaTile}>
            <View style={styles.areaHeader}>
              <View style={[styles.dotIndicator, { backgroundColor: area.color }]} />
              <Text style={styles.areaName} numberOfLines={1}>
                {area.name}
              </Text>
            </View>
            <View style={styles.areaMetrics}>
              <Text style={styles.areaHours}>{area.hours} sa</Text>
              <Text style={styles.areaPercent}>%{area.percentage}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Denge Tavsiyesi Çağrısı */}
      <View style={styles.tipBox}>
        <Ionicons name="compass-outline" size={16} color={mobileTheme.colors.primary} />
        <Text style={styles.tipText}>
          Sayısal derslere ağırlık veriyorsun. Son deneme analizine göre Sosyal netlerini korumak için haftalık en az
          4.5 saat ayırmalısın.
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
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
  goalBadge: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  goalPercent: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.primary,
  },
  goalLabel: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
  hoursBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  hoursCol: {
    alignItems: "center",
    gap: 2,
  },
  hoursValue: {
    ...mobileTheme.type.heading,
    fontSize: 20,
    color: mobileTheme.colors.text,
  },
  targetValue: {
    ...mobileTheme.type.heading,
    fontSize: 20,
    color: mobileTheme.colors.accent,
  },
  hoursUnit: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
  },
  hoursDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  hoursDivider: {
    width: 1,
    height: 30,
    backgroundColor: mobileTheme.colors.border,
  },
  barContainer: {
    paddingVertical: 2,
  },
  segmentedBar: {
    height: 10,
    borderRadius: 5,
    flexDirection: "row",
    overflow: "hidden",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  barSegment: {
    height: "100%",
  },
  areasGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  areaTile: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  areaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  areaName: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    flex: 1,
  },
  areaMetrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  areaHours: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  areaPercent: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  tipBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.primarySoft,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
  },
  tipText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.text,
    flex: 1,
    lineHeight: 16,
  },
}));
