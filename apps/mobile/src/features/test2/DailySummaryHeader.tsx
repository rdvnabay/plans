import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { addDaysToKey, fromDateKey } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";
import { SCENARIO_OPTIONS } from "./scenarioPresets";
import type { DailySummaryViewModel, SummaryScenarioId } from "./types";

const DAY_LABELS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const MONTH_LABELS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

type DailySummaryHeaderProps = {
  todayKey: string;
  selectedDateKey: string;
  onSelectDateKey: (dateKey: string) => void;
  scenarioId: SummaryScenarioId;
  onSelectScenario: (id: SummaryScenarioId) => void;
  summary: DailySummaryViewModel;
};

function formatShortDay(dateKey: string, todayKey: string) {
  const d = fromDateKey(dateKey);
  const dayName =
    dateKey === todayKey ? "Bugün" : dateKey === addDaysToKey(todayKey, -1) ? "Dün" : DAY_LABELS[d.getDay()]!;
  return {
    dayName,
    dayNumber: String(d.getDate()),
    fullLabel: `${d.getDate()} ${MONTH_LABELS[d.getMonth()]} ${DAY_LABELS[d.getDay()]}`,
  };
}

export function DailySummaryHeader({
  todayKey,
  selectedDateKey,
  onSelectDateKey,
  scenarioId,
  onSelectScenario,
  summary,
}: DailySummaryHeaderProps) {
  const recentDays = [-4, -3, -2, -1, 0].map(offset => addDaysToKey(todayKey, offset));
  const currentMeta = formatShortDay(selectedDateKey, todayKey);

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.titleColumn}>
          <Text style={styles.eyebrow}>GÜNLÜK BİLANÇO & RİTİM</Text>
          <Text style={styles.title}>Günün Özeti</Text>
          <Text style={styles.dateSubtitle}>{currentMeta.fullLabel}</Text>
        </View>

        <View style={styles.scoreBadge}>
          <View style={styles.scoreHeader}>
            <Ionicons name="sparkles-outline" size={14} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.scoreLabel}>Gün Dengesi</Text>
          </View>
          <Text style={styles.scoreValue}>%{summary.rhythmScore}</Text>
          <Text style={styles.scoreStatus}>{summary.dayClosed ? "Gün Kapandı" : "Gün Sürüyor"}</Text>
        </View>
      </View>

      <View style={styles.dayStrip}>
        {recentDays.map(dateKey => {
          const item = formatShortDay(dateKey, todayKey);
          const selected = dateKey === selectedDateKey;
          return (
            <Pressable
              key={dateKey}
              onPress={() => onSelectDateKey(dateKey)}
              accessibilityRole="button"
              accessibilityLabel={`${item.dayName} ${item.dayNumber} gün özetini aç`}
              accessibilityState={{ selected }}
              style={[styles.dayPill, selected && styles.dayPillSelected]}
            >
              <Text style={[styles.dayPillName, selected && styles.dayPillTextSelected]}>{item.dayName}</Text>
              <Text style={[styles.dayPillNum, selected && styles.dayPillTextSelected]}>{item.dayNumber}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.scenarioSection}>
        <Text style={styles.scenarioSectionTitle}>Görünüm / Senaryo Modu</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scenarioRow}>
          {SCENARIO_OPTIONS.map(option => {
            const active = option.id === scenarioId;
            return (
              <Pressable
                key={option.id}
                onPress={() => onSelectScenario(option.id)}
                accessibilityRole="button"
                accessibilityLabel={`${option.label} senaryosunu göster`}
                accessibilityState={{ selected: active }}
                style={[styles.scenarioChip, active && styles.scenarioChipActive]}
              >
                <Ionicons
                  name={option.id === "live" ? "pulse-outline" : "layers-outline"}
                  size={15}
                  color={active ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
                />
                <Text style={[styles.scenarioChipText, active && styles.scenarioChipTextActive]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.heroBanner}>
        <View style={styles.heroIconWrap}>
          <Ionicons
            name={summary.isLiveEmpty ? "compass-outline" : "checkmark-done-circle-outline"}
            size={22}
            color={mobileTheme.colors.primaryDeep}
          />
        </View>
        <View style={styles.heroTextCol}>
          <Text style={styles.heroHeadline}>{summary.headline}</Text>
          <Text style={styles.heroSubheadline}>{summary.subheadline}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.md,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.md,
  },
  titleColumn: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: mobileTheme.colors.primaryDeep,
  },
  title: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  dateSubtitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  scoreBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderRadius: mobileTheme.radius.lg,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.sm,
    alignItems: "flex-end",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  scoreHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  scoreLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  scoreValue: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  scoreStatus: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "600",
  },
  dayStrip: {
    flexDirection: "row",
    gap: mobileTheme.spacing.xs,
  },
  dayPill: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: mobileTheme.spacing.xs,
    gap: 2,
  },
  dayPillSelected: {
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderColor: mobileTheme.colors.primaryDeep,
  },
  dayPillName: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  dayPillNum: {
    ...mobileTheme.type.label,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  dayPillTextSelected: {
    color: mobileTheme.colors.onPrimary,
  },
  scenarioSection: {
    gap: mobileTheme.spacing.xs,
  },
  scenarioSectionTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  scenarioRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.xs,
  },
  scenarioChip: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  scenarioChipActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primaryDeep,
  },
  scenarioChipText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  scenarioChipTextActive: {
    color: mobileTheme.colors.primaryDeep,
  },
  heroBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    padding: mobileTheme.spacing.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  heroIconWrap: {
    width: 38,
    height: 38,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTextCol: {
    flex: 1,
    gap: 4,
  },
  heroHeadline: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  heroSubheadline: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
}));
