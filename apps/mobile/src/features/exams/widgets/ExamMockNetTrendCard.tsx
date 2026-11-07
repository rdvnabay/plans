import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type MockTrial = {
  id: string;
  name: string;
  date: string;
  tytNet: number;
  aytNet: number;
  correct: number;
  incorrect: number;
  empty: number;
};

const DEFAULT_TRIALS: MockTrial[] = [
  { id: "1", name: "Deneme 1", date: "12 Eki", tytNet: 72.0, aytNet: 41.5, correct: 80, incorrect: 32, empty: 8 },
  { id: "2", name: "Deneme 2", date: "26 Eki", tytNet: 76.5, aytNet: 46.0, correct: 85, incorrect: 34, empty: 1 },
  { id: "3", name: "Deneme 3", date: "09 Kas", tytNet: 81.0, aytNet: 50.5, correct: 90, incorrect: 36, empty: 0 },
  { id: "4", name: "Deneme 4", date: "23 Kas", tytNet: 84.0, aytNet: 54.0, correct: 93, incorrect: 36, empty: 0 },
  { id: "5", name: "Deneme 5", date: "07 Ara", tytNet: 88.5, aytNet: 59.0, correct: 97, incorrect: 34, empty: 0 },
];

/**
 * Deneme Net Trend Grafiği: Son denemelerin TYT & AYT net gelişimi,
 * artış rozeti ve seçili deneme analizi.
 */
export function ExamMockNetTrendCard({ trials = DEFAULT_TRIALS }: { trials?: MockTrial[] }) {
  const [activeTab, setActiveTab] = useState<"tyt" | "ayt">("tyt");
  const [selectedId, setSelectedId] = useState<string>(trials[trials.length - 1]?.id ?? "5");

  const selectedTrial = trials.find(t => t.id === selectedId) ?? trials[trials.length - 1];

  const firstNet = activeTab === "tyt" ? (trials[0]?.tytNet ?? 0) : (trials[0]?.aytNet ?? 0);
  const lastNet = activeTab === "tyt" ? selectedTrial.tytNet : selectedTrial.aytNet;
  const netDiff = Number((lastNet - firstNet).toFixed(1));

  const maxScale = activeTab === "tyt" ? 120 : 80;

  return (
    <Card style={styles.card}>
      {/* Başlık ve Filtre */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="trending-up-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Deneme Net Trendi</Text>
            <Text style={styles.cardSubtitle}>Son 5 deneme net gelişimi</Text>
          </View>
        </View>

        {/* TYT / AYT Seçici */}
        <View style={styles.tabContainer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="TYT Netleri"
            onPress={() => setActiveTab("tyt")}
            style={[styles.tabButton, activeTab === "tyt" && styles.tabButtonActive]}
          >
            <Text style={[styles.tabText, activeTab === "tyt" && styles.tabTextActive]}>TYT</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="AYT Netleri"
            onPress={() => setActiveTab("ayt")}
            style={[styles.tabButton, activeTab === "ayt" && styles.tabButtonActive]}
          >
            <Text style={[styles.tabText, activeTab === "ayt" && styles.tabTextActive]}>AYT</Text>
          </Pressable>
        </View>
      </View>

      {/* İstatistik Özet Kartı */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Son Net</Text>
          <Text style={styles.summaryValue}>{lastNet}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Gelişim</Text>
          <View style={styles.growthBadge}>
            <Ionicons
              name={netDiff >= 0 ? "arrow-up" : "arrow-down"}
              size={12}
              color={netDiff >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger}
            />
            <Text
              style={[
                styles.growthText,
                { color: netDiff >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger },
              ]}
            >
              {netDiff >= 0 ? `+${netDiff}` : `${netDiff}`} Net
            </Text>
          </View>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Hedef Net</Text>
          <Text style={styles.summaryTarget}>{activeTab === "tyt" ? "100.0" : "70.0"}</Text>
        </View>
      </View>

      {/* Bar Grafiği */}
      <View style={styles.chartWrapper}>
        <View style={styles.chartBars}>
          {trials.map(trial => {
            const val = activeTab === "tyt" ? trial.tytNet : trial.aytNet;
            const heightPercent = Math.max(15, Math.min(Math.round((val / maxScale) * 100), 100));
            const isSelected = trial.id === selectedTrial.id;

            return (
              <Pressable
                key={trial.id}
                accessibilityRole="button"
                accessibilityLabel={`${trial.name}: ${val} Net, ${trial.date}`}
                onPress={() => setSelectedId(trial.id)}
                style={styles.barCol}
              >
                <Text style={[styles.barVal, isSelected && styles.barValSelected]}>{val.toFixed(1)}</Text>

                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { height: `${heightPercent}%` },
                      isSelected ? styles.barFillSelected : styles.barFillNormal,
                    ]}
                  />
                </View>

                <Text style={[styles.barLabel, isSelected && styles.barLabelSelected]} numberOfLines={1}>
                  {trial.date}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Seçili Deneme Detay Şeridi */}
      <View style={styles.detailCard}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailTitle}>
            {selectedTrial.name} ({selectedTrial.date})
          </Text>
          <Text style={styles.detailSub}>Analiz Kırılımı</Text>
        </View>

        <View style={styles.detailMetrics}>
          <View style={styles.metricItem}>
            <View style={[styles.metricDot, { backgroundColor: mobileTheme.colors.success }]} />
            <Text style={styles.metricText}>Doğru: {selectedTrial.correct}</Text>
          </View>
          <View style={styles.metricItem}>
            <View style={[styles.metricDot, { backgroundColor: mobileTheme.colors.danger }]} />
            <Text style={styles.metricText}>Yanlış: {selectedTrial.incorrect}</Text>
          </View>
          <View style={styles.metricItem}>
            <View style={[styles.metricDot, { backgroundColor: mobileTheme.colors.textMuted }]} />
            <Text style={styles.metricText}>Boş: {selectedTrial.empty}</Text>
          </View>
        </View>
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
  tabContainer: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.full,
    padding: 2,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tabButton: {
    minHeight: 32,
    minWidth: 44,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  tabButtonActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  tabText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  tabTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  summaryItem: {
    alignItems: "center",
    gap: 4,
  },
  summaryLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  summaryValue: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 18,
    color: mobileTheme.colors.text,
  },
  summaryTarget: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 18,
    color: mobileTheme.colors.accent,
  },
  summaryDivider: {
    width: 1,
    height: 24,
    backgroundColor: mobileTheme.colors.border,
  },
  growthBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  growthText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
  },
  chartWrapper: {
    paddingTop: 8,
    paddingBottom: 4,
  },
  chartBars: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 140,
    paddingHorizontal: 8,
  },
  barCol: {
    alignItems: "center",
    justifyContent: "flex-end",
    flex: 1,
    height: "100%",
  },
  barVal: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    marginBottom: 6,
  },
  barValSelected: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  barTrack: {
    width: 22,
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.sm,
    justifyContent: "flex-end",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  barFill: {
    width: "100%",
    borderRadius: mobileTheme.radius.sm,
  },
  barFillNormal: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderTopWidth: 2,
    borderTopColor: mobileTheme.colors.primary,
  },
  barFillSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  barLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    marginTop: 6,
  },
  barLabelSelected: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  detailCard: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  detailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  detailSub: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  detailMetrics: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metricItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metricDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  metricText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
}));
