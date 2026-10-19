import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { fromDateKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Sheet } from "@/components/ui/Sheet";
import {
  adjustmentHint,
  countLevels,
  dayLevel,
  describeDay,
  goalApproaches,
  weeklyShare,
  type DayLevel,
  type GoalApproach,
  type ReadingGoals,
  type TieredGoal,
  type WeeklyGoal,
} from "@/features/library/readingGoals";
import type { ReadingWeek } from "@/features/library/readingStats";
import { mobileTheme, themedStyles } from "@/theme";

// Renkler okunurken aktif temadan alınır (tema değişince yeni renk gelir).
export const levelVisual: Record<DayLevel, { icon: keyof typeof Ionicons.glyphMap; readonly color: string }> = {
  none: {
    icon: "ellipse-outline",
    get color() {
      return mobileTheme.colors.textSecondary;
    },
  },
  below: {
    icon: "arrow-down-circle",
    get color() {
      return mobileTheme.colors.textSecondary;
    },
  },
  kept: {
    icon: "checkmark-circle-outline",
    get color() {
      return mobileTheme.colors.primaryDeep;
    },
  },
  met: {
    icon: "checkmark-circle",
    get color() {
      return mobileTheme.colors.success;
    },
  },
  stretch: {
    icon: "arrow-up-circle",
    get color() {
      return mobileTheme.colors.success;
    },
  },
};

type ReadingGoalCardProps = {
  goals: ReadingGoals;
  /** Son 7 günün sayfaları; en eski başta, bugün sonda. */
  recentPages: readonly number[];
  /** Haftalık yaklaşımın geçmişi için ardışık 7 günlük dönemler (en yeni başta). */
  weeks: readonly ReadingWeek[];
  /** Hedefi kaydeder; `onSaved` yalnız kayıt başarılıysa çağrılır. */
  onChange: (goals: ReadingGoals, onSaved?: () => void) => void;
};

/**
 * Ekranın en üstündeki hedef kartı. Üç yaklaşım (kademeli, aralık, haftalık) aynı veriyle karşılaştırılabilsin
 * diye kartın üstünde bölümlü seçimle değiştirilir; her yaklaşımın ayarı ayrı saklanır. Durum yalnız renkle
 * değil ikon ve cümleyle de anlatılır.
 */
export function ReadingGoalCard({ goals, recentPages, weeks, onChange }: ReadingGoalCardProps) {
  const [editing, setEditing] = useState<GoalApproach | null>(null);
  const today = recentPages[recentPages.length - 1] ?? 0;

  const sheet = (
    <Sheet visible={editing !== null} title="Okuma hedefi" onClose={() => setEditing(null)}>
      {editing ? (
        <ReadingGoalForm
          goals={goals}
          initialApproach={editing}
          onSave={next => {
            onChange(next, () => setEditing(null));
          }}
        />
      ) : null}
    </Sheet>
  );

  if (!goals.approach) {
    return (
      <Card>
        <View style={styles.intro}>
          <View style={styles.introIcon}>
            <Ionicons name="flag-outline" size={22} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.copy}>
            <Text accessibilityRole="header" style={styles.cardTitle}>
              Okuma hedefi
            </Text>
            <Text style={styles.secondary}>Kademeli, aralık ya da haftalık bir hedef seç; zor günlerde de devamlılığı birlikte koruyalım.</Text>
          </View>
        </View>
        <Button label="Hedef koy" variant="secondary" onPress={() => setEditing("tiered")} />
        {sheet}
      </Card>
    );
  }

  const approach = goals.approach;
  const summary = goalApproaches.find(item => item.value === approach)?.summary;
  const hint = adjustmentHint(goals, recentPages);
  return (
    <Card>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.eyebrow}>
          Okuma hedefi
        </Text>
        <IconButton icon="create-outline" label="Hedefi düzenle" variant="plain" onPress={() => setEditing(approach)} />
      </View>
      <View style={styles.switcher}>
        <SegmentedControl options={goalApproaches} value={approach} onChange={value => onChange({ ...goals, approach: value })} />
        <Text style={styles.muted}>{summary}</Text>
      </View>
      <TodayLine goals={goals} pages={today} />
      {approach === "tiered" ? <TieredBody goals={goals} recentPages={recentPages} /> : null}
      {approach === "range" ? <RangeBody goals={goals} recentPages={recentPages} /> : null}
      {approach === "weekly" ? <WeeklyBody goal={goals.weekly} recentPages={recentPages} weeks={weeks} /> : null}
      {hint ? (
        <View style={styles.hint}>
          <Ionicons name="bulb-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.hintText}>{hint}</Text>
        </View>
      ) : null}
      {sheet}
    </Card>
  );
}

/** Bugünün okunan sayfası ve etkin yaklaşıma göre durumu. */
function TodayLine({ goals, pages }: { goals: ReadingGoals; pages: number }) {
  const visual = levelVisual[dayLevel(goals, pages)];
  const description = describeDay(goals, pages);
  return (
    <View style={styles.today} accessible accessibilityLabel={`Bugün ${pages} sayfa. ${description}.`}>
      <Text style={styles.todayValue}>
        {pages}
        <Text style={styles.todayUnit}> sayfa bugün</Text>
      </Text>
      <View style={styles.row}>
        <Ionicons name={visual.icon} size={18} color={visual.color} />
        <Text style={[styles.status, { color: visual.color }]}>{description}</Text>
      </View>
    </View>
  );
}

const tierRows: readonly { key: keyof TieredGoal; label: string; level: DayLevel }[] = [
  { key: "minimum", label: "Minimum", level: "kept" },
  { key: "standard", label: "Standart", level: "met" },
  { key: "stretch", label: "Üst", level: "stretch" },
];

/** Kademeli: üç basamak bugün hangisine ulaşıldığını gösterir; hafta özeti devamlılık ve performansı ayırır. */
function TieredBody({ goals, recentPages }: { goals: ReadingGoals; recentPages: readonly number[] }) {
  const goal = goals.tiered;
  const today = recentPages[recentPages.length - 1] ?? 0;
  const counts = countLevels(goals, recentPages);
  const keptDays = counts.kept + counts.met + counts.stretch;
  const metDays = counts.met + counts.stretch;
  return (
    <>
      <View style={styles.tiers}>
        {tierRows.map(tier => {
          const reached = today >= goal[tier.key];
          return (
            <View
              key={tier.key}
              accessible
              accessibilityLabel={`${tier.label} ${goal[tier.key]} sayfa, ${reached ? "ulaşıldı" : "henüz değil"}`}
              style={[styles.tier, reached && styles.tierReached]}
            >
              <View style={styles.row}>
                <Text style={styles.tierLabel}>{tier.label}</Text>
                {reached ? <Ionicons name="checkmark" size={14} color={levelVisual[tier.level].color} /> : null}
              </View>
              <Text style={styles.tierValue}>{goal[tier.key]}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.counts}>
        <CountTile value={`${keptDays}/7`} label="gün minimum" />
        <CountTile value={`${metDays}/7`} label="gün standart" />
        <CountTile value={`${counts.stretch}/7`} label="gün üst hedef" />
      </View>
    </>
  );
}

/** Aralık: bugünün değeri alt–üst bandına göre bir çubukta; hafta özeti aralıkta geçen günleri sayar. */
function RangeBody({ goals, recentPages }: { goals: ReadingGoals; recentPages: readonly number[] }) {
  const goal = goals.range;
  const today = recentPages[recentPages.length - 1] ?? 0;
  const scale = Math.max(goal.high * 1.4, today, 1);
  const counts = countLevels(goals, recentPages);
  const percent = (value: number) => `${Math.min(100, (value / scale) * 100)}%` as const;
  return (
    <>
      <View accessible accessibilityLabel={`Hedef aralığı ${goal.low}–${goal.high} sayfa, bugün ${today} sayfa`} style={styles.band}>
        <View style={styles.bandTrack}>
          <View style={[styles.bandRange, { left: percent(goal.low), width: percent(goal.high - goal.low) }]} />
          {today > 0 ? <View style={[styles.bandMarker, { left: percent(today) }]} /> : null}
        </View>
        <View style={styles.bandLabels}>
          {(goal.high - goal.low) / scale < 0.12 ? (
            <Text style={[styles.muted, styles.bandLabel, { left: percent(goal.low) }]}>
              {goal.low === goal.high ? goal.low : `${goal.low}–${goal.high}`}
            </Text>
          ) : (
            <>
              <Text style={[styles.muted, styles.bandLabel, { left: percent(goal.low) }]}>{goal.low}</Text>
              <Text style={[styles.muted, styles.bandLabel, { left: percent(goal.high) }]}>{goal.high}</Text>
            </>
          )}
        </View>
      </View>
      <View style={styles.counts}>
        <CountTile value={`${counts.met}/7`} label="gün aralıkta" />
        <CountTile value={`${counts.stretch}/7`} label="gün üstünde" />
        <CountTile value={`${counts.below}/7`} label="gün altında" />
      </View>
    </>
  );
}

const weekLabels = ["Son 7 gün", "Önceki 7 gün", "2 hafta önce", "3 hafta önce"];

/** Haftalık: toplam sayfa ve okuma günü iki ayrı gösterge; gün noktaları okumanın haftaya yayılışını gösterir. */
function WeeklyBody({ goal, recentPages, weeks }: { goal: WeeklyGoal; recentPages: readonly number[]; weeks: readonly ReadingWeek[] }) {
  const [showHistory, setShowHistory] = useState(false);
  const pages = recentPages.reduce((sum, value) => sum + value, 0);
  const readDays = recentPages.filter(value => value > 0).length;
  const share = weeklyShare(goal);
  return (
    <>
      <View style={styles.metric} accessible accessibilityLabel={`Son 7 günde ${pages} sayfa, hedef ${goal.pages}`}>
        <View style={styles.metricHead}>
          <Text style={styles.metricLabel}>Toplam sayfa</Text>
          <Text style={styles.metricValue}>
            {pages} / {goal.pages}
          </Text>
        </View>
        <ProgressBar value={Math.min(1, pages / goal.pages)} label={`Haftalık sayfa ilerlemesi ${pages} / ${goal.pages}`} />
      </View>
      <View style={styles.metric} accessible accessibilityLabel={`Son 7 günün ${readDays}'inde okudun, hedef ${goal.days} gün`}>
        <View style={styles.metricHead}>
          <Text style={styles.metricLabel}>Okuma günü</Text>
          <Text style={styles.metricValue}>
            {readDays} / {goal.days}
          </Text>
        </View>
        <View style={styles.dots}>
          {recentPages.map((value, index) => (
            <View key={index} style={[styles.dot, value > 0 && (value >= share ? styles.dotMet : styles.dotRead)]} />
          ))}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: showHistory }}
        onPress={() => setShowHistory(value => !value)}
        style={styles.historyToggle}
      >
        <Text style={styles.link}>{showHistory ? "Geçmiş haftaları gizle" : "Geçmiş haftalar"}</Text>
        <Ionicons name={showHistory ? "chevron-up" : "chevron-down"} size={16} color={mobileTheme.colors.primaryDeep} />
      </Pressable>
      {showHistory
        ? weeks.map((item, index) => {
            const reached = item.pages >= goal.pages;
            const visual = levelVisual[reached ? "met" : "below"];
            return (
              <View key={item.start} style={styles.historyRow} accessible accessibilityLabel={`${weekLabels[index]}: ${item.pages} sayfa, ${reached ? "hedefe ulaşıldı" : `hedefin ${goal.pages - item.pages} sayfa altında`}`}>
                <View style={styles.copy}>
                  <Text style={styles.historyTitle}>{weekLabels[index]}</Text>
                  <Text style={styles.muted}>
                    {fromDateKey(item.start).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })} –{" "}
                    {fromDateKey(item.end).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                  </Text>
                </View>
                <Text style={styles.historyValue}>{item.pages}</Text>
                <Ionicons name={visual.icon} size={16} color={visual.color} />
              </View>
            );
          })
        : null}
    </>
  );
}

function CountTile({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.countTile} accessible accessibilityLabel={`${value.replace("/", " / ")} ${label}`}>
      <Text style={styles.countValue}>{value}</Text>
      <Text numberOfLines={2} style={styles.muted}>
        {label}
      </Text>
    </View>
  );
}

/** Kademeleri sırada tutar: biri değişince diğerleri gerekirse onu izler. */
function orderTiers(next: TieredGoal, changed: keyof TieredGoal): TieredGoal {
  const value = next[changed];
  if (changed === "minimum") return { minimum: value, standard: Math.max(value, next.standard), stretch: Math.max(value, next.stretch) };
  if (changed === "stretch") return { minimum: Math.min(value, next.minimum), standard: Math.min(value, next.standard), stretch: value };
  return { minimum: Math.min(value, next.minimum), standard: value, stretch: Math.max(value, next.stretch) };
}

type ReadingGoalFormProps = { goals: ReadingGoals; initialApproach: GoalApproach; onSave: (goals: ReadingGoals) => void };

/** Yaklaşımı seç ve ayarla; diğer yaklaşımların ayarı korunur. */
function ReadingGoalForm({ goals, initialApproach, onSave }: ReadingGoalFormProps) {
  const [approach, setApproach] = useState(initialApproach);
  const [tiered, setTiered] = useState(goals.tiered);
  const [range, setRange] = useState(goals.range);
  const [weekly, setWeekly] = useState(goals.weekly);
  const summary = goalApproaches.find(item => item.value === approach)?.summary;
  const setTier = (key: keyof TieredGoal) => (value: number) => setTiered(current => orderTiers({ ...current, [key]: value }, key));

  return (
    <View style={styles.form}>
      <SegmentedControl options={goalApproaches} value={approach} onChange={setApproach} />
      <Text style={styles.secondary}>{summary}</Text>
      {approach === "tiered" ? (
        <>
          <NumberStepper label="Minimum (zor günler)" unit="sayfa" value={tiered.minimum} onChange={setTier("minimum")} min={1} max={500} presets={[3, 5, 10]} hint="Kopmamak için taban; tutmak devamlılık sayılır." />
          <NumberStepper label="Standart (normal günler)" unit="sayfa" value={tiered.standard} onChange={setTier("standard")} min={1} max={500} presets={[10, 15, 20]} />
          <NumberStepper label="Üst hedef (iyi günler)" unit="sayfa" value={tiered.stretch} onChange={setTier("stretch")} min={1} max={500} presets={[20, 30, 40]} hint="İsteğe bağlı; her gün beklenmez." />
        </>
      ) : null}
      {approach === "range" ? (
        <>
          <NumberStepper
            label="Alt sınır"
            unit="sayfa"
            value={range.low}
            onChange={low => setRange(current => ({ low, high: Math.max(low, current.high) }))}
            min={1}
            max={500}
            presets={[5, 8, 10]}
          />
          <NumberStepper
            label="Üst sınır"
            unit="sayfa"
            value={range.high}
            onChange={high => setRange(current => ({ low: Math.min(high, current.low), high }))}
            min={1}
            max={500}
            presets={[15, 20, 30]}
          />
        </>
      ) : null}
      {approach === "weekly" ? (
        <>
          <NumberStepper
            label="Haftada kaç sayfa?"
            unit="sayfa"
            value={weekly.pages}
            onChange={pages => setWeekly(current => ({ ...current, pages }))}
            step={10}
            min={10}
            max={3000}
            presets={[70, 150, 300]}
            hint={`Günde yaklaşık ${weeklyShare(weekly)} sayfa`}
          />
          <NumberStepper label="Haftada kaç gün okuyacaksın?" unit="gün" value={weekly.days} onChange={days => setWeekly(current => ({ ...current, days }))} min={1} max={7} presets={[3, 5, 7]} />
        </>
      ) : null}
      <Button label="Hedefi kaydet" onPress={() => onSave({ approach, tiered, range, weekly })} />
      {goals.approach ? <Button label="Hedefi kaldır" variant="secondary" onPress={() => onSave({ ...goals, approach: null })} /> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  intro: { flexDirection: "row", alignItems: "center", gap: 12 },
  introIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: mobileTheme.colors.primarySoft },
  copy: { flex: 1, gap: 2 },
  cardTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  head: { minHeight: 32, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  eyebrow: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, textTransform: "uppercase", letterSpacing: 0.6 },
  secondary: { ...mobileTheme.type.label, fontWeight: "500", color: mobileTheme.colors.textSecondary },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  link: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  switcher: { gap: 6, marginTop: -8 },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  today: { gap: 4 },
  todayValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  todayUnit: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.textSecondary },
  status: { flex: 1, ...mobileTheme.type.label },
  tiers: { flexDirection: "row", gap: 8 },
  tier: {
    flex: 1,
    gap: 2,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  tierReached: { borderColor: mobileTheme.colors.success, backgroundColor: mobileTheme.colors.surfaceRaised },
  tierLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  tierValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  counts: { flexDirection: "row", gap: 8 },
  countTile: { flex: 1, gap: 2, paddingHorizontal: 10, paddingVertical: 8, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surfaceRaised },
  countValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  band: { gap: 4, paddingTop: 4 },
  bandTrack: { height: 12, borderRadius: 6, backgroundColor: mobileTheme.colors.surfaceRaised, overflow: "hidden" },
  bandRange: { position: "absolute", top: 0, bottom: 0, minWidth: 4, backgroundColor: mobileTheme.colors.success, opacity: 0.45 },
  bandMarker: { position: "absolute", top: 0, bottom: 0, width: 4, marginLeft: -2, borderRadius: 2, backgroundColor: mobileTheme.colors.text },
  bandLabels: { height: 16 },
  bandLabel: { position: "absolute", top: 0, marginLeft: -8, fontVariant: ["tabular-nums"] },
  metric: { gap: 6 },
  metricHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  metricLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  metricValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  dots: { flexDirection: "row", gap: 8 },
  dot: { flex: 1, height: 10, borderRadius: 5, backgroundColor: mobileTheme.colors.border },
  dotRead: { backgroundColor: mobileTheme.colors.primary },
  dotMet: { backgroundColor: mobileTheme.colors.success },
  historyToggle: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", marginBottom: -8 },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 4 },
  historyTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  historyValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  hint: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.primarySoft },
  hintText: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  form: { gap: 14 },
}));
