import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function TodayDeepVsShallowRatioCard() {
  const deepWorkMinutes = 210; // 3.5 saat
  const shallowWorkMinutes = 90; // 1.5 saat
  const meetingMinutes = 60; // 1 saat
  const totalTrackedMinutes = deepWorkMinutes + shallowWorkMinutes + meetingMinutes; // 360 dk = 6 saat

  const deepRatio = totalTrackedMinutes > 0 ? deepWorkMinutes / totalTrackedMinutes : 0;
  const shallowRatio = totalTrackedMinutes > 0 ? shallowWorkMinutes / totalTrackedMinutes : 0;
  const meetingRatio = totalTrackedMinutes > 0 ? meetingMinutes / totalTrackedMinutes : 0;

  const focusQualityScore = 84;

  return (
    <Card>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="pie-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Derin vs. Sığ İş Dengesi</Text>
            <Text style={styles.cardSubtitle}>Bilişsel yük ve net odak dağılımı</Text>
          </View>
        </View>
      </View>

      {/* Skor ve Özet */}
      <View style={styles.scoreHeaderRow}>
        <View style={styles.scoreMetric}>
          <Text style={styles.scoreValue}>{focusQualityScore}</Text>
          <Text style={styles.scoreUnit}>/ 100</Text>
        </View>
        <View style={styles.scoreTextGroup}>
          <Text style={styles.scoreTitle}>Yüksek Zihinsel Verimlilik</Text>
          <Text style={styles.scoreDesc}>
            Bugünkü mesainin %{Math.round(deepRatio * 100)}&apos;i kesintisiz derin odakla geçti.
          </Text>
        </View>
      </View>

      {/* Segmentli Çubuk */}
      <View style={styles.stackedBarContainer}>
        <View
          style={[
            styles.barSegment,
            {
              flex: deepRatio,
              backgroundColor: mobileTheme.colors.primary,
              borderTopLeftRadius: 6,
              borderBottomLeftRadius: 6,
            },
          ]}
        />
        <View
          style={[
            styles.barSegment,
            {
              flex: shallowRatio,
              backgroundColor: mobileTheme.colors.accent,
            },
          ]}
        />
        <View
          style={[
            styles.barSegment,
            {
              flex: meetingRatio,
              backgroundColor: mobileTheme.colors.warning,
              borderTopRightRadius: 6,
              borderBottomRightRadius: 6,
            },
          ]}
        />
      </View>

      {/* 3 Dağılım Kartı */}
      <View style={styles.metricsGrid}>
        <View style={[styles.metricCell, { borderColor: mobileTheme.colors.primary }]}>
          <View style={[styles.dot, { backgroundColor: mobileTheme.colors.primary }]} />
          <Text style={styles.cellValue}>3 sa 30 dk</Text>
          <Text style={styles.cellLabel}>Derin Çalışma</Text>
          <Text style={[styles.cellPercentage, { color: mobileTheme.colors.primary }]}>
            %{Math.round(deepRatio * 100)}
          </Text>
        </View>

        <View style={[styles.metricCell, { borderColor: mobileTheme.colors.accent }]}>
          <View style={[styles.dot, { backgroundColor: mobileTheme.colors.accent }]} />
          <Text style={styles.cellValue}>1 sa 30 dk</Text>
          <Text style={styles.cellLabel}>Sığ / İdari İş</Text>
          <Text style={[styles.cellPercentage, { color: mobileTheme.colors.accent }]}>
            %{Math.round(shallowRatio * 100)}
          </Text>
        </View>

        <View style={[styles.metricCell, { borderColor: mobileTheme.colors.warning }]}>
          <View style={[styles.dot, { backgroundColor: mobileTheme.colors.warning }]} />
          <Text style={styles.cellValue}>1 sa 00 dk</Text>
          <Text style={styles.cellLabel}>Toplantı & İletişim</Text>
          <Text style={[styles.cellPercentage, { color: mobileTheme.colors.warning }]}>
            %{Math.round(meetingRatio * 100)}
          </Text>
        </View>
      </View>

      {/* Hedef İlerlemesi */}
      <View style={styles.targetSection}>
        <View style={styles.targetRow}>
          <Text style={styles.targetLabel}>Günlük Derin Çalışma Hedefi: 4 Saat</Text>
          <Text style={styles.targetPercent}>%87.5</Text>
        </View>
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: `${Math.round((210 / 240) * 100)}%` }]} />
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  scoreHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  scoreMetric: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  scoreUnit: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 2,
    color: mobileTheme.colors.textMuted,
  },
  scoreTextGroup: {
    flex: 1,
  },
  scoreTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    marginBottom: 2,
  },
  scoreDesc: {
    fontSize: 12,
    lineHeight: 16,
    color: mobileTheme.colors.textMuted,
  },
  stackedBarContainer: {
    height: 12,
    borderRadius: 6,
    flexDirection: "row",
    overflow: "hidden",
    marginBottom: 16,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  barSegment: {
    height: "100%",
  },
  metricsGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  metricCell: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginBottom: 4,
  },
  cellValue: {
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    marginBottom: 2,
    textAlign: "center",
  },
  cellLabel: {
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    marginBottom: 4,
    textAlign: "center",
  },
  cellPercentage: {
    fontSize: 12,
    fontWeight: "800",
  },
  targetSection: {
    gap: 6,
  },
  targetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  targetLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  targetPercent: {
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 3,
  },
}));
