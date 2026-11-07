import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type TimeBand = {
  id: string;
  label: string;
  hours: string;
  energyLevel: "peak" | "moderate" | "low" | "relax";
  idealActivity: string;
  heightPercent: number;
};

const BANDS: TimeBand[] = [
  {
    id: "b1",
    label: "08-11",
    hours: "08:00 - 11:30",
    energyLevel: "peak",
    idealActivity: "Analitik & Zorlu Görevler",
    heightPercent: 95,
  },
  {
    id: "b2",
    label: "11-13",
    hours: "11:30 - 13:30",
    energyLevel: "moderate",
    idealActivity: "Planlama & İletişim",
    heightPercent: 70,
  },
  {
    id: "b3",
    label: "13-15",
    hours: "13:30 - 15:00",
    energyLevel: "low",
    idealActivity: "Yürüyüş & Hafif İşler",
    heightPercent: 40,
  },
  {
    id: "b4",
    label: "15-18",
    hours: "15:00 - 18:30",
    energyLevel: "peak",
    idealActivity: "Dil Pratiği & Spor",
    heightPercent: 85,
  },
  {
    id: "b5",
    label: "18-21",
    hours: "18:30 - 21:00",
    energyLevel: "moderate",
    idealActivity: "Akşam Yemeği & Sosyal",
    heightPercent: 60,
  },
  {
    id: "b6",
    label: "21-23",
    hours: "21:00 - 23:00",
    energyLevel: "relax",
    idealActivity: "Kitap & Günü Kapatma",
    heightPercent: 45,
  },
];

/**
 * Günün Enerji Eğrisi & İdeal Zamanlama (Biorhythm):
 * Sirkadiyen ritim dalgalanması ve saatlere göre en verimli aktivite önerisi.
 */
export function TodayEnergyBiorhythmCurveCard() {
  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="pulse-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Enerji Eğrisi & Ritim</Text>
            <Text style={styles.cardSubtitle}>Sirkadiyen odak dalgalanması</Text>
          </View>
        </View>

        <View style={styles.activeBandBadge}>
          <Ionicons name="flash" size={12} color={mobileTheme.colors.primary} />
          <Text style={styles.activeBandText}>Zirve Odak Dilimi</Text>
        </View>
      </View>

      {/* Sütun Grafik Şeklinde Enerji Eğrisi */}
      <View style={styles.chartWrapper}>
        <View style={styles.barsContainer}>
          {BANDS.map(band => {
            const isPeak = band.energyLevel === "peak";
            const isLow = band.energyLevel === "low";

            const barColor = isPeak
              ? mobileTheme.colors.primary
              : isLow
                ? mobileTheme.colors.accent
                : mobileTheme.colors.textSecondary;

            return (
              <View key={band.id} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { height: `${band.heightPercent}%`, backgroundColor: barColor }]} />
                </View>
                <Text style={styles.bandLabel}>{band.label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Şu Anki İdeal Aktivite Çağrısı */}
      <View style={styles.callout}>
        <Ionicons name="bulb-outline" size={16} color={mobileTheme.colors.primary} />
        <View style={styles.calloutContent}>
          <Text style={styles.calloutTitle}>Şu Anki En Verimli Kullanım:</Text>
          <Text style={styles.calloutText}>
            Beynin analitik problem çözmeye en açık saatlerinde. Telefon bildirimlerini sessize alarak derin çalışma
            yapman önerilir.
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
  activeBandBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  activeBandText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  chartWrapper: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  barsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: 90,
  },
  barCol: {
    alignItems: "center",
    justifyContent: "flex-end",
    flex: 1,
    height: "100%",
  },
  barTrack: {
    width: 18,
    flex: 1,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.sm,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    width: "100%",
    borderRadius: mobileTheme.radius.sm,
  },
  bandLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    marginTop: 6,
  },
  callout: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
  },
  calloutContent: {
    flex: 1,
    gap: 2,
  },
  calloutTitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  calloutText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.text,
    lineHeight: 16,
  },
}));
