import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { fromDateKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { Sheet } from "@/components/ui/Sheet";
import {
  adjustmentHint,
  countLevels,
  dayLevel,
  describeDay,
  goalApproaches,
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

/** İlerleme dolgusunun rengi: hedef ve üstü yeşil, yalnız minimum vurgu rengi, altı ana renk. */
const fillStyle = (level: DayLevel) => (level === "met" || level === "stretch" ? styles.fillReached : level === "kept" ? styles.fillKept : null);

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
 * Ekranın en üstündeki sade hedef kartı: büyük tek değer, tek satır durum, tek görsel ve tek satır hafta özeti.
 * Yaklaşım (kademeli, aralık, haftalık) başlıktaki haptan açılan formda değiştirilir; her yaklaşımın ayarı ayrı
 * saklanır. Durum yalnız renkle değil ikon ve cümleyle de anlatılır.
 */
export function ReadingGoalCard({ goals, recentPages, weeks, onChange }: ReadingGoalCardProps) {
  const [editing, setEditing] = useState<GoalApproach | null>(null);

  const sheet = (
    <Sheet visible={editing !== null} title="Okuma hedefi" onClose={() => setEditing(null)}>
      {editing ? <ReadingGoalForm goals={goals} initialApproach={editing} onSave={next => onChange(next, () => setEditing(null))} /> : null}
    </Sheet>
  );

  if (!goals.approach) {
    return (
      <Card>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hedef koy"
          accessibilityHint="Okuma hedefi seç"
          onPress={() => setEditing("tiered")}
          style={({ pressed }) => [styles.empty, pressed && styles.pressed]}
        >
          <View style={styles.emptyIcon}>
            <Ionicons name="flag-outline" size={20} color={mobileTheme.colors.primaryDeep} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.emptyTitle}>Hedef koy</Text>
            <Text style={styles.muted}>Zor günlerde de devam et</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textMuted} />
        </Pressable>
        {sheet}
      </Card>
    );
  }

  const approach = goals.approach;
  const label = goalApproaches.find(item => item.value === approach)?.label ?? "";
  const hint = adjustmentHint(goals, recentPages);
  return (
    <Card>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.eyebrow}>
          Okuma hedefi
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hedefi düzenle: ${label}`}
          onPress={() => setEditing(approach)}
          hitSlop={{ top: 8, bottom: 8 }}
          style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
        >
          <Text style={styles.pillText}>{label}</Text>
          <Ionicons name="options-outline" size={16} color={mobileTheme.colors.primaryDeep} />
        </Pressable>
      </View>
      {approach === "tiered" ? <TieredBody goals={goals} recentPages={recentPages} /> : null}
      {approach === "range" ? <RangeBody goals={goals} recentPages={recentPages} /> : null}
      {approach === "weekly" ? <WeeklyBody goal={goals.weekly} recentPages={recentPages} weeks={weeks} /> : null}
      {hint ? (
        <View style={styles.row}>
          <Ionicons name="bulb-outline" size={16} color={mobileTheme.colors.textSecondary} />
          <Text style={[styles.secondary, styles.flex]}>{hint}</Text>
        </View>
      ) : null}
      {sheet}
    </Card>
  );
}

/** Büyük değer ve yanında küçük referans (ör. "12 / 10 sayfa"), altında ikonlu tek satır durum. */
function Hero({ value, of, status, level, label }: { value: number; of: string; status: string; level: DayLevel; label: string }) {
  const visual = levelVisual[level];
  return (
    <View style={styles.hero} accessible accessibilityLabel={label}>
      <Text style={styles.heroValue}>
        {value}
        <Text style={styles.heroOf}> {of}</Text>
      </Text>
      <View style={styles.row}>
        <Ionicons name={visual.icon} size={16} color={visual.color} />
        <Text style={[styles.status, { color: visual.color }]}>{status}</Text>
      </View>
    </View>
  );
}

/** Kademeli: bugünün sayfası tek çubukta; minimum ve standart çizgiyle işaretli, uç üst hedef. */
function TieredBody({ goals, recentPages }: { goals: ReadingGoals; recentPages: readonly number[] }) {
  const { minimum, standard, stretch } = goals.tiered;
  const today = recentPages[recentPages.length - 1] ?? 0;
  const level = dayLevel(goals, today);
  const status = describeDay(goals, today);
  const scale = Math.max(stretch, today, 1);
  const counts = countLevels(goals, recentPages);
  return (
    <>
      <Hero value={today} of={`/ ${standard} sayfa`} status={status} level={level} label={`Bugün ${today} sayfa. ${status}.`} />
      <View style={styles.track}>
        <View style={[styles.fill, fillStyle(level), { width: `${Math.min(100, (today / scale) * 100)}%` }]} />
        {[minimum, standard].map((mark, index) => (
          <View key={index} style={[styles.tick, { left: `${(mark / scale) * 100}%` }]} />
        ))}
      </View>
      <Text style={styles.muted}>
        Min {minimum} · Standart {standard} · Üst {stretch}
      </Text>
      <Text style={styles.secondary}>
        Son 7 gün: {counts.kept + counts.met + counts.stretch} gün minimum, {counts.met + counts.stretch} gün standart
      </Text>
    </>
  );
}

/** Aralık: bugünün değeri alt–üst bandına göre tek çubukta. */
function RangeBody({ goals, recentPages }: { goals: ReadingGoals; recentPages: readonly number[] }) {
  const { low, high } = goals.range;
  const today = recentPages[recentPages.length - 1] ?? 0;
  const level = dayLevel(goals, today);
  const status = describeDay(goals, today);
  const scale = Math.max(high * 1.4, today, 1);
  const percent = (value: number) => `${Math.min(100, (value / scale) * 100)}%` as const;
  const counts = countLevels(goals, recentPages);
  return (
    <>
      <Hero value={today} of={`/ ${low}–${high} sayfa`} status={status} level={level} label={`Bugün ${today} sayfa. ${status}.`} />
      <View style={styles.track}>
        <View style={[styles.band, { left: percent(low), width: percent(high - low) }]} />
        {today > 0 ? <View style={[styles.marker, { left: percent(today) }]} /> : null}
      </View>
      <Text style={styles.secondary}>Son 7 gün: {counts.met + counts.stretch} gün aralıkta ya da üstünde</Text>
    </>
  );
}

const weekLabels = ["Son 7 gün", "Önceki 7 gün", "2 hafta önce", "3 hafta önce"];

/** Haftalık: toplam sayfa çubukta, okuma günleri yedi küçük noktada. */
function WeeklyBody({ goal, recentPages, weeks }: { goal: WeeklyGoal; recentPages: readonly number[]; weeks: readonly ReadingWeek[] }) {
  const [showHistory, setShowHistory] = useState(false);
  const pages = recentPages.reduce((sum, value) => sum + value, 0);
  const readDays = recentPages.filter(value => value > 0).length;
  const done = pages >= goal.pages;
  const status = done ? "Haftalık hedef tamam" : `${goal.pages - pages} sayfa kaldı`;
  return (
    <>
      <Hero
        value={pages}
        of={`/ ${goal.pages} sayfa`}
        status={status}
        level={done ? "met" : pages > 0 ? "below" : "none"}
        label={`Son 7 günde ${pages} sayfa, hedef ${goal.pages}. ${status}.`}
      />
      <View style={styles.track}>
        <View style={[styles.fill, done && styles.fillReached, { width: `${Math.min(100, (pages / goal.pages) * 100)}%` }]} />
      </View>
      <View style={styles.row} accessible accessibilityLabel={`Son 7 günün ${readDays}'inde okudun, hedef ${goal.days} gün`}>
        <View style={styles.dots}>
          {recentPages.map((value, index) => (
            <View key={index} style={[styles.dot, value > 0 && styles.dotRead]} />
          ))}
        </View>
        <Text style={styles.secondary}>
          {readDays}/{goal.days} gün
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: showHistory }}
        onPress={() => setShowHistory(value => !value)}
        style={styles.historyToggle}
      >
        <Text style={styles.link}>Geçmiş haftalar</Text>
        <Ionicons name={showHistory ? "chevron-up" : "chevron-down"} size={16} color={mobileTheme.colors.primaryDeep} />
      </Pressable>
      {showHistory
        ? weeks.map((item, index) => {
            const reached = item.pages >= goal.pages;
            const visual = levelVisual[reached ? "met" : "below"];
            return (
              <View
                key={item.start}
                style={styles.historyRow}
                accessible
                accessibilityLabel={`${weekLabels[index]}: ${item.pages} sayfa, ${reached ? "hedefe ulaşıldı" : `hedefin ${goal.pages - item.pages} sayfa altında`}`}
              >
                <Text style={[styles.historyTitle, styles.flex]}>{weekLabels[index]}</Text>
                <Text style={styles.muted}>
                  {fromDateKey(item.start).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })} –{" "}
                  {fromDateKey(item.end).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                </Text>
                <Text style={styles.historyValue}>{item.pages}</Text>
                <Ionicons name={visual.icon} size={16} color={visual.color} />
              </View>
            );
          })
        : null}
    </>
  );
}

/** Kademeleri sırada tutar: biri değişince diğerleri gerekirse onu izler. */
function orderTiers(next: TieredGoal, changed: keyof TieredGoal): TieredGoal {
  const value = next[changed];
  if (changed === "minimum") return { minimum: value, standard: Math.max(value, next.standard), stretch: Math.max(value, next.stretch) };
  if (changed === "stretch") return { minimum: Math.min(value, next.minimum), standard: Math.min(value, next.standard), stretch: value };
  return { minimum: Math.min(value, next.minimum), standard: value, stretch: Math.max(value, next.stretch) };
}

const DAILY_MAX = 500;

/** Tek satır −/+ seçici; sınırları uygular. */
function Stepper({ label, value, unit, step = 1, min = 1, max = DAILY_MAX, onChange }: { label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (value: number) => void }) {
  return (
    <InlineStepper
      label={label}
      display={`${value} ${unit}`}
      onDecrease={() => onChange(Math.max(min, value - step))}
      onIncrease={() => onChange(Math.min(max, value + step))}
      canDecrease={value > min}
      canIncrease={value < max}
    />
  );
}

const tierFields: readonly { key: keyof TieredGoal; label: string }[] = [
  { key: "minimum", label: "Minimum · zor gün" },
  { key: "standard", label: "Standart · normal gün" },
  { key: "stretch", label: "Üst · iyi gün" },
];

type ReadingGoalFormProps = { goals: ReadingGoals; initialApproach: GoalApproach; onSave: (goals: ReadingGoals) => void };

/** Yaklaşımı seç ve kompakt −/+ satırlarıyla ayarla; diğer yaklaşımların ayarı korunur. */
function ReadingGoalForm({ goals, initialApproach, onSave }: ReadingGoalFormProps) {
  const [approach, setApproach] = useState(initialApproach);
  const [tiered, setTiered] = useState(goals.tiered);
  const [range, setRange] = useState(goals.range);
  const [weekly, setWeekly] = useState(goals.weekly);
  const summary = goalApproaches.find(item => item.value === approach)?.summary;
  const setTier = (key: keyof TieredGoal) => (value: number) => setTiered(current => orderTiers({ ...current, [key]: value }, key));

  return (
    <View style={styles.form}>
      <View style={styles.formIntro}>
        <SegmentedControl options={goalApproaches} value={approach} onChange={setApproach} />
        <Text style={[styles.secondary, styles.center]}>{summary}</Text>
      </View>
      {approach === "tiered" ? (
        <View style={styles.fields}>
          {tierFields.map(field => (
            <View key={field.key} style={styles.pair}>
              <Stepper label={field.label} unit="sayfa" value={tiered[field.key]} onChange={setTier(field.key)} />
            </View>
          ))}
        </View>
      ) : null}
      {approach === "range" ? (
        <View style={styles.fields}>
          <View style={styles.pair}>
            <Stepper label="Alt sınır" unit="sayfa" value={range.low} onChange={low => setRange(current => ({ low, high: Math.max(low, current.high) }))} />
          </View>
          <View style={styles.pair}>
            <Stepper label="Üst sınır" unit="sayfa" value={range.high} onChange={high => setRange(current => ({ low: Math.min(high, current.low), high }))} />
          </View>
        </View>
      ) : null}
      {approach === "weekly" ? (
        <View style={styles.fields}>
          <View style={styles.pair}>
            <Stepper label="Haftalık sayfa" unit="sayfa" value={weekly.pages} step={10} min={10} max={3000} onChange={pages => setWeekly(current => ({ ...current, pages }))} />
          </View>
          <View style={styles.pair}>
            <Stepper label="Okuma günü" unit="gün" value={weekly.days} max={7} onChange={days => setWeekly(current => ({ ...current, days }))} />
          </View>
        </View>
      ) : null}
      <Button label="Kaydet" onPress={() => onSave({ approach, tiered, range, weekly })} />
      {goals.approach ? (
        <Pressable accessibilityRole="button" onPress={() => onSave({ ...goals, approach: null })} style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
          <Text style={styles.removeText}>Hedefi kaldır</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  copy: { flex: 1, gap: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  pressed: { opacity: 0.8 },
  eyebrow: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, textTransform: "uppercase", letterSpacing: 0.6 },
  secondary: { ...mobileTheme.type.label, fontWeight: "500", color: mobileTheme.colors.textSecondary },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  link: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  empty: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 12 },
  emptyIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: mobileTheme.colors.primarySoft },
  emptyTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  head: { minHeight: 32, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  pill: {
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  pillText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  hero: { gap: 2 },
  heroValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  heroOf: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.textSecondary },
  status: { flex: 1, ...mobileTheme.type.label },
  track: { height: 8, borderRadius: 4, backgroundColor: mobileTheme.colors.surfaceRaised, overflow: "hidden" },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 4, backgroundColor: mobileTheme.colors.primary },
  fillKept: { backgroundColor: mobileTheme.colors.accent },
  fillReached: { backgroundColor: mobileTheme.colors.success },
  tick: { position: "absolute", top: 0, bottom: 0, width: 2, marginLeft: -1, backgroundColor: mobileTheme.colors.textMuted },
  band: { position: "absolute", top: 0, bottom: 0, minWidth: 4, backgroundColor: mobileTheme.colors.success, opacity: 0.45 },
  marker: { position: "absolute", top: 0, bottom: 0, width: 4, marginLeft: -2, borderRadius: 2, backgroundColor: mobileTheme.colors.text },
  dots: { flex: 1, flexDirection: "row", gap: 6 },
  dot: { flex: 1, height: 6, borderRadius: 3, backgroundColor: mobileTheme.colors.border },
  dotRead: { backgroundColor: mobileTheme.colors.success },
  historyToggle: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", marginVertical: -8 },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 2 },
  historyTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  historyValue: { ...mobileTheme.type.bodyStrong, minWidth: 36, textAlign: "right", color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  form: { gap: 16 },
  formIntro: { gap: 8 },
  // InlineStepper satır içinde esner; dikey listede her biri kendi satırına (pair) sarılır.
  fields: { gap: 8 },
  pair: { flexDirection: "row", gap: 8 },
  remove: { minHeight: mobileTheme.touchTarget.min, alignItems: "center", justifyContent: "center" },
  removeText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
}));
