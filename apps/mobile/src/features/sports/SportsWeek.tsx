import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { SportSessionDto } from "@personalhub/api-client";
import { addDaysToKey, formatDuration, formatDurationCompact, fromDateKey, toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { getMutationError } from "@/components/ui/QueryState";
import { formatDayTitle } from "@/features/modules/shared";
import { useSportsCalendar } from "@/features/sports/api";
import { iconFor } from "@/features/sports/branches";
import {
  formatKm,
  paceLabel,
  planAdherence,
  plannedForDay,
  sportsWeek,
  weekStartOf,
  weekTitle,
  type PlannedItem,
  type PlannedStatus,
  type QuickTemplate,
  type SportPlan,
} from "@/features/sports/sportsStats";
import { mobileTheme, themedStyles } from "@/theme";

const monthOf = (dateKey: string) => {
  const date = fromDateKey(dateKey);
  return new Date(date.getFullYear(), date.getMonth(), 1, 12);
};

type SportsWeekProps = {
  /** Haftalık hareket hedefi (dk); günlük karşılığı grafikte çizgi olarak görünür. */
  weeklyGoal: number;
  /** Haftalık program (branş → günler). */
  plans: readonly SportPlan[];
  onAdd: () => void;
  /** Planlı antrenmanı o güne kaydet (branş ve hedef süre dolu gelir). */
  onLogPlanned: (template: QuickTemplate, dateKey: string) => void;
  onEditProgram: () => void;
};

const plannedLabels: Record<PlannedStatus, string> = {
  done: "Yapıldı",
  missed: "Yapılmadı",
  today: "Bugün",
  upcoming: "Planlı",
};

/** Günün planlarının tek işaretle özeti: hepsi yapıldıysa dolu yeşil, kaçırılan varsa soluk, bekleyen varsa halka. */
function dayMarker(items: readonly PlannedItem[]): "done" | "missed" | "pending" | null {
  if (items.length === 0) return null;
  if (items.every(item => item.status === "done")) return "done";
  if (items.some(item => item.status === "today" || item.status === "upcoming")) return "pending";
  return "missed";
}

/**
 * Haftalık takip (Kitaplar'daki okuma günlüğü gibi): Pazartesi–Pazar sütunlar, günlük hedef çizgisi;
 * açılışta bugün seçili, güne dokununca o günün antrenmanları altta. Bugünün yapılanları ekranın üstündeki
 * "Bugün yaptıkların" listesinde olduğundan bugün seçiliyken altta yalnız bekleyen planlar görünür. Haftalar ‹ › ile gezilir.
 */
export function SportsWeek({ weeklyGoal, plans, onAdd, onLogPlanned, onEditProgram }: SportsWeekProps) {
  const todayKey = toDateKey(new Date());
  const thisWeek = weekStartOf(todayKey);
  const [weekStart, setWeekStart] = useState(thisWeek);
  const [selected, setSelected] = useState(todayKey);
  const weekEnd = addDaysToKey(weekStart, 6);
  // Hafta iki aya yayılabilir; iki ayın kaydı da çekilir (aynı aysa tek istek paylaşılır).
  const startMonth = useSportsCalendar(monthOf(weekStart));
  const endMonth = useSportsCalendar(monthOf(weekEnd));
  const sessions = [
    ...(startMonth.data?.days ?? []),
    ...(startMonth.data === endMonth.data ? [] : (endMonth.data?.days ?? [])),
  ].flatMap(day => day.sessions);
  const days = sportsWeek(weekStart, sessions, todayKey);
  const dailyGoal = Math.max(1, Math.round(weeklyGoal / 7));
  const maximum = Math.max(1, dailyGoal, ...days.map(day => day.minutes));
  const totals = days.reduce(
    (sum, day) => ({
      minutes: sum.minutes + day.minutes,
      count: sum.count + day.sessions.length,
      km: sum.km + day.sessions.reduce((total, item) => total + (item.distanceKm ?? 0), 0),
    }),
    { minutes: 0, count: 0, km: 0 }
  );
  const selectedDay = days.find(day => day.key === selected) ?? days[0]!;
  // Ayın verisi hiç gelmediyse hafta "antrenman yok" gibi görünmesin. QueryState'teki sırayla: bağlantı bekleyen
  // sorgu hatadan önce bakılır; yeniden denerken hata durumu sürse de "Yükleniyor…" görünür.
  const months = [startMonth, endMonth];
  const offline = months.some(month => month.fetchStatus === "paused" && !month.data);
  const failedMonth = offline ? undefined : months.find(month => month.isError && !month.data);
  const loading = !offline && months.some(month => month.isFetching && !month.data);
  const plannedByDay = new Map(days.map(day => [day.key, plannedForDay(day.key, plans, sessions, todayKey)]));
  const selectedPlanned = plannedByDay.get(selectedDay.key) ?? [];
  const showsToday = selectedDay.key === todayKey;
  const pendingPlanned = selectedPlanned.filter(item => item.status !== "done");
  const adherence = planAdherence(weekStart, plans, sessions, todayKey);

  const goToWeek = (offset: number) => {
    const next = addDaysToKey(weekStart, offset * 7);
    setWeekStart(next);
    // Bu haftaya dönülünce bugün, başka haftada o haftanın Pazartesi'si seçilir.
    setSelected(next === thisWeek ? todayKey : next);
  };

  const nav = (
    <View style={styles.nav}>
      <IconButton icon="chevron-back" label="Önceki hafta" variant="plain" onPress={() => goToWeek(-1)} />
      <View style={styles.navCopy}>
        <Text style={styles.navTitle}>{weekTitle(weekStart, todayKey)}</Text>
        <Text style={styles.muted}>
          {offline
            ? "Çevrimdışısın"
            : loading
              ? "Yükleniyor…"
              : failedMonth
                ? "Antrenmanlar alınamadı"
                : totals.count
                  ? `${totals.count} antrenman · ${formatDurationCompact(totals.minutes)}${totals.km > 0 ? ` · ${formatKm(totals.km)}` : ""}`
                  : "Antrenman yok"}
        </Text>
      </View>
      <IconButton
        icon="chevron-forward"
        label="Sonraki hafta"
        variant="plain"
        disabled={weekStart >= thisWeek}
        onPress={() => goToWeek(1)}
      />
    </View>
  );

  if (offline) {
    return (
      <Card>
        {nav}
        <EmptyState
          icon="cloud-offline-outline"
          title="Çevrimdışısın"
          message="Bu haftanın antrenmanları henüz cihazda yok. Bağlantı gelince yüklenecek."
        />
      </Card>
    );
  }

  if (failedMonth) {
    return (
      <Card>
        {nav}
        <EmptyState
          icon="cloud-offline-outline"
          title="Antrenmanlar alınamadı"
          message={getMutationError(failedMonth.error, "Bağlantını kontrol edip yeniden dene.")}
          actionLabel="Yeniden dene"
          onAction={() => {
            void startMonth.refetch();
            void endMonth.refetch();
          }}
        />
      </Card>
    );
  }

  return (
    <Card>
      {nav}
      <Pressable
        accessibilityRole="button"
        onPress={onEditProgram}
        hitSlop={4}
        style={({ pressed }) => [styles.program, pressed && styles.pressed]}
      >
        <Ionicons name="calendar-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        <Text style={styles.programText}>
          {plans.length === 0
            ? "Haftalık program oluştur"
            : adherence.due > 0
              ? `Program: ${adherence.done}/${adherence.due} yapıldı · haftada ${adherence.total} planlı`
              : `Program: haftada ${adherence.total} planlı antrenman`}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primaryDeep} />
      </Pressable>

      <View style={styles.week}>
        {days.map(day => {
          const isSelected = day.key === selectedDay.key;
          const reached = day.minutes >= dailyGoal;
          const planned = plannedByDay.get(day.key) ?? [];
          const marker = dayMarker(planned);
          // Gelecek gün yalnız planı varsa seçilebilir (ne planlandığını görmek için).
          const selectable = !day.isFuture || planned.length > 0;
          const planText = planned.length
            ? `, planlı: ${planned.map(item => `${item.plan.branch} (${plannedLabels[item.status].toLocaleLowerCase("tr-TR")})`).join(", ")}`
            : "";
          return (
            <Pressable
              key={day.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected, disabled: !selectable }}
              accessibilityLabel={`${formatDayTitle(day.key)}: ${day.minutes ? `${day.minutes} dakika, ${reached ? "günlük hedefe ulaştın" : `günlük hedefin ${dailyGoal - day.minutes} dakika altında`}` : "antrenman yok"}${planText}`}
              disabled={!selectable}
              onPress={() => setSelected(day.key)}
              style={[styles.day, day.isFuture && !planned.length && styles.dayFuture]}
            >
              <View style={styles.valueRow}>
                {reached ? <Ionicons name="checkmark" size={12} color={mobileTheme.colors.success} /> : null}
                <Text style={[styles.value, reached && styles.valueReached, isSelected && styles.selectedText]}>
                  {day.minutes || ""}
                </Text>
              </View>
              <View style={[styles.track, isSelected && styles.trackSelected]}>
                <View
                  style={[styles.fill, reached && styles.fillReached, { height: `${(day.minutes / maximum) * 100}%` }]}
                />
                {/* Günlük hedef çizgisi; üst kenarda kırpılmasın diye en fazla %96. */}
                <View
                  pointerEvents="none"
                  style={[styles.targetLine, { bottom: `${Math.min(96, (dailyGoal / maximum) * 100)}%` }]}
                />
              </View>
              <Text style={[styles.label, isSelected && styles.selectedText]}>{day.label}</Text>
              <View
                style={[
                  styles.marker,
                  marker === "done" && styles.markerDone,
                  marker === "pending" && styles.markerPending,
                  marker === "missed" && styles.markerMissed,
                ]}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.legendLine} />
          <Text style={styles.muted}>Günlük hedef {dailyGoal} dk</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, styles.fillReached]} />
          <Text style={styles.muted}>Hedefte / üstünde</Text>
        </View>
        {plans.length ? (
          <View style={styles.legendItem}>
            <View style={[styles.marker, styles.markerPending]} />
            <Text style={styles.muted}>Planlı gün</Text>
          </View>
        ) : null}
      </View>

      {showsToday ? null : (
        <View style={styles.dayHeader} accessibilityLiveRegion="polite">
          <Text style={styles.dayTitle}>{formatDayTitle(selectedDay.key)}</Text>
          <Text style={styles.dayTotal}>{selectedDay.minutes ? formatDuration(selectedDay.minutes) : ""}</Text>
        </View>
      )}
      {pendingPlanned.map(item => (
        <PlannedRow
          key={item.plan.id}
          item={item}
          onLog={() =>
            onLogPlanned(
              { branch: item.plan.branch, durationMinutes: item.plan.minutes ?? 30, distanceKm: null },
              selectedDay.key
            )
          }
        />
      ))}
      {showsToday
        ? null
        : selectedDay.sessions.map((session, index) => (
            <SessionRow
              key={session.id}
              session={session}
              divided={index > 0 || pendingPlanned.length > 0}
              planned={selectedPlanned.some(item => item.session?.id === session.id)}
            />
          ))}
      {!showsToday && selectedDay.sessions.length === 0 && selectedPlanned.length === 0 && !selectedDay.isFuture ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAdd}
          style={({ pressed }) => [styles.emptyDay, pressed && styles.pressed]}
        >
          <Ionicons name="add-circle-outline" size={20} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.emptyText}>Bu gün antrenman yok · ekle</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

/** Henüz yapılmamış planlı antrenman: bugün/geçmişte tek dokunuşla kaydedilir, gelecekte yalnız gösterilir. */
function PlannedRow({ item, onLog }: { item: PlannedItem; onLog: () => void }) {
  const canLog = item.status === "today" || item.status === "missed";
  return (
    <View style={styles.sessionRow}>
      <View style={[styles.iconTile, styles.iconTilePlanned]}>
        <Ionicons name={iconFor(item.plan.branch)} size={22} color={mobileTheme.colors.textSecondary} />
      </View>
      <View style={styles.sessionCopy}>
        <Text style={styles.sessionTitle}>{item.plan.branch}</Text>
        <Text style={styles.muted}>
          {plannedLabels[item.status]}
          {item.plan.minutes ? ` · hedef ${item.plan.minutes} dk` : ""}
        </Text>
      </View>
      {canLog ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.plan.branch} antrenmanını kaydet`}
          onPress={onLog}
          style={({ pressed }) => [styles.logButton, pressed && styles.pressed]}
        >
          <Text style={styles.logButtonText}>Kaydet</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Antrenman satırı: branş ikonu, mesafe, tempo/hız, not ve süre; programdaki bir planı karşılıyorsa işaretli. */
export function SessionRow({
  session,
  divided = false,
  planned = false,
}: {
  session: SportSessionDto;
  divided?: boolean;
  planned?: boolean;
}) {
  const pace = paceLabel(session.branch, session.durationMinutes, session.distanceKm);
  const details = [session.distanceKm ? formatKm(session.distanceKm) : null, pace, session.notes]
    .filter(Boolean)
    .join(" · ");
  return (
    <View style={[styles.sessionRow, divided && styles.sessionDivided]}>
      <View style={styles.iconTile}>
        <Ionicons name={iconFor(session.branch)} size={22} color={mobileTheme.colors.primaryDeep} />
      </View>
      <View style={styles.sessionCopy}>
        <View style={styles.titleRow}>
          <Text style={styles.sessionTitle}>{session.branch}</Text>
          {planned ? (
            <View style={styles.plannedBadge}>
              <Ionicons name="checkmark" size={12} color={mobileTheme.colors.success} />
              <Text style={styles.plannedBadgeText}>Plan</Text>
            </View>
          ) : null}
        </View>
        {details ? (
          <Text numberOfLines={1} style={styles.muted}>
            {details}
          </Text>
        ) : null}
      </View>
      <Text style={styles.sessionValue}>{formatDuration(session.durationMinutes)}</Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  nav: { flexDirection: "row", alignItems: "center", marginHorizontal: -8, marginTop: -4 },
  navCopy: { flex: 1, alignItems: "center", gap: 2 },
  navTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  week: { flexDirection: "row", gap: 8 },
  day: { flex: 1, alignItems: "center", gap: 4 },
  dayFuture: { opacity: 0.4 },
  valueRow: { minHeight: 16, flexDirection: "row", alignItems: "center", gap: 1 },
  value: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  valueReached: { color: mobileTheme.colors.success, fontWeight: "700" },
  track: {
    width: "100%",
    height: 72,
    justifyContent: "flex-end",
    overflow: "hidden",
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  trackSelected: { borderWidth: 2, borderColor: mobileTheme.colors.primaryDeep },
  fill: { width: "100%", backgroundColor: mobileTheme.colors.primary },
  fillReached: { backgroundColor: mobileTheme.colors.success },
  targetLine: { position: "absolute", left: 0, right: 0, height: 2, backgroundColor: mobileTheme.colors.primaryDeep },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  selectedText: { color: mobileTheme.colors.text, fontWeight: "700" },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendLine: { width: 18, height: 2, backgroundColor: mobileTheme.colors.primaryDeep },
  legendSwatch: { width: 12, height: 12, borderRadius: 3 },
  dayHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12, paddingTop: 4 },
  dayTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textTransform: "capitalize" },
  dayTotal: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  emptyDay: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 8 },
  emptyText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  pressed: { opacity: 0.8 },
  sessionRow: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  sessionDivided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: mobileTheme.colors.border },
  program: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: -6,
  },
  programText: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  marker: { width: 8, height: 8, borderRadius: 4 },
  markerDone: { backgroundColor: mobileTheme.colors.success },
  markerPending: { borderWidth: 2, borderColor: mobileTheme.colors.primary },
  markerMissed: { backgroundColor: mobileTheme.colors.border },
  iconTilePlanned: { backgroundColor: mobileTheme.colors.surfaceRaised },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  plannedBadge: { flexDirection: "row", alignItems: "center", gap: 2 },
  plannedBadgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.success },
  logButton: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: mobileTheme.touchTarget.min / 2,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  logButtonText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  iconTile: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  sessionCopy: { flex: 1, gap: 2 },
  sessionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  sessionValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
