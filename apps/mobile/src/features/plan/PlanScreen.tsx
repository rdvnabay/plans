import { useCallback, useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import {
  createEmptyDayPlan,
  findFreeGaps,
  formatClock,
  formatDuration,
  fromDateKey,
  getCurrentAndNextBlock,
  getPlannedMinutes,
  getWeekDateKeys,
  isDateKey,
  isTimed,
  logicalDayKey,
  logicalMinutesOfDay,
  parseClock,
  suggestBlockStart,
  type PlanBlock,
  type PlanGap,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { ReminderPrompt } from "@/features/notifications";
import { BlockEditorSheet, type BlockEditorTarget } from "@/features/plan/BlockEditorSheet";
import { BlockRow } from "@/features/plan/BlockRow";
import { PlanLoadAdvice } from "@/features/plan/PlanLoadAdvice";
import { EstimationCard } from "@/features/plan/EstimationCard";
import { planActions, useDayPlan, useDayPlans } from "@/features/plan/planStore";
import { usePlanCompletionFeedback } from "@/features/plan/usePlanCompletionFeedback";
import { SyncIssueNotice } from "@/features/plan/SyncIssueNotice";
import { usePlanFeedStatus } from "@/features/plan/usePlanFeedStatus";
import { FirstUseTip } from "@/features/onboarding";
import { WeekStrip } from "@/features/plan/WeekStrip";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";

type TimelineItem = { kind: "block"; block: PlanBlock } | { kind: "gap"; gap: PlanGap };

export function PlanScreen() {
  const playCompletionFeedback = usePlanCompletionFeedback();
  const now = useNow();
  // Gece 04:00'e kadar önceki gün sürer; Bugün ekranıyla aynı günü gösterir.
  const todayKey = logicalDayKey(now);
  const params = useLocalSearchParams<{ date?: string }>();
  const requestedKey = isDateKey(params.date) ? params.date : undefined;
  const [selectedKey, setSelectedKey] = useState(requestedKey ?? todayKey);
  // Sekme açık kaldığı için başka ekrandan gelen gün (ör. "Yarını planla") her gelişinde seçilir.
  const [appliedKey, setAppliedKey] = useState(requestedKey);
  if (requestedKey !== appliedKey) {
    setAppliedKey(requestedKey);
    if (requestedKey) setSelectedKey(requestedKey);
  }
  // Ekran açıkken 04:00'te gün değişince "Bugün" seçiliyse yeni güne geçilir; başka bir gün seçiliyse dokunulmaz.
  const [shownTodayKey, setShownTodayKey] = useState(todayKey);
  if (todayKey !== shownTodayKey) {
    setShownTodayKey(todayKey);
    // Güncelleyiciyle: aynı render'da parametreyle gelen gün kuyruğa alındıysa o korunur.
    setSelectedKey(current => (current === shownTodayKey ? todayKey : current));
  }
  // Parametre kullanılınca temizlenir; aynı gün yeniden istendiğinde yine uygulanır.
  useEffect(() => {
    if (params.date) router.setParams({ date: undefined });
  }, [params.date]);
  const [editor, setEditor] = useState<BlockEditorTarget | null>(null);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const plan = useDayPlan(selectedKey) ?? createEmptyDayPlan();
  const weekPlans = useDayPlans(getWeekDateKeys(selectedKey));
  const isToday = selectedKey === todayKey;
  const nowMinutes = logicalMinutesOfDay(now);
  const feedStatus = usePlanFeedStatus(selectedKey, todayKey, plan.activities, nowMinutes);
  // Kayıtla karşılanan plan "şimdi" sayılmaz; Bugün ekranındaki odak kartıyla aynı kural.
  const current = isToday
    ? getCurrentAndNextBlock(
        plan.activities.map(block => (feedStatus.isComplete(block) ? { ...block, done: true } : block)),
        nowMinutes
      ).current
    : undefined;
  const plannedMinutes = getPlannedMinutes(plan.activities);

  const anytimePlans = plan.activities.filter(block => !isTimed(block));
  const items: TimelineItem[] = [
    ...plan.activities.filter(isTimed).map(block => ({ kind: "block" as const, block })),
    ...findFreeGaps(plan, 30)
      // Bugün için geçmişte kalan boşluklar önerilmez; kalan kısım şimdiki çeyrek saatten başlar.
      .map(gap => (isToday ? { ...gap, start: Math.max(gap.start, Math.ceil(nowMinutes / 15) * 15) } : gap))
      .filter(gap => gap.end - gap.start >= 30)
      .map(gap => ({ kind: "gap" as const, gap })),
  ].sort((first, second) => startOf(first) - startOf(second));

  const openCreate = (start?: number, duration?: number) =>
    setEditor({
      mode: "create",
      dateKey: selectedKey,
      start: start ?? suggestBlockStart(plan, isToday ? nowMinutes : 0),
      duration,
    });

  return (
    <Screen>
      <ScreenHeader
        eyebrow={fromDateKey(selectedKey).toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}
        title="Plan"
        trailing={<IconButton icon="add" label="Seçili güne plan ekle" variant="filled" onPress={() => openCreate()} />}
      />

      <SyncIssueNotice />
      <FirstUseTip
        id="plan"
        title="Günlük planını oluştur"
        message="Uyanma ve yatma saatlerini belirle, ardından gününe uygun etkinlikler ekle."
      />
      <ReminderPrompt hasTimedPlan={plan.activities.some(block => isTimed(block) && !feedStatus.isComplete(block))} />

      <WeekStrip selectedKey={selectedKey} todayKey={todayKey} plans={weekPlans} onSelect={setSelectedKey} />

      <View style={styles.summaryRow}>
        <View style={styles.summaryCopy}>
          <Text style={styles.dayTitle}>
            {fromDateKey(selectedKey).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}
          </Text>
          <Text style={styles.summaryText}>
            {plan.activities.length
              ? `${plan.activities.length} plan${plannedMinutes ? ` · ${formatDuration(plannedMinutes)} saatli` : ""}`
              : "Henüz plan yok"}
          </Text>
        </View>
        {!isToday ? <Chip label="Bugün" icon="today-outline" onPress={() => setSelectedKey(todayKey)} /> : null}
      </View>

      {/* Plan yükü uyarısı */}
      <PlanLoadAdvice
        dateKey={selectedKey}
        isPast={selectedKey < todayKey}
        plan={plan}
        isComplete={feedStatus.isComplete}
        showToast={setToast}
      />

      <EstimationCard todayKey={todayKey} />

      {plan.activities.length === 0 ? (
        <EmptyState
          icon="calendar-clear-outline"
          title="Bu gün boş"
          message="Önemli işini en verimli saatine yerleştir; geri kalanını boşluklara dağıt."
          actionLabel="Plan ekle"
          onAction={() => openCreate()}
        />
      ) : (
        <View style={styles.timeline}>
          {anytimePlans.length ? <Text style={styles.groupTitle}>Gün içinde</Text> : null}
          {anytimePlans.map(block => (
            <BlockRow
              key={block.id}
              block={block}
              status={feedStatus.itemFor(block.id)?.status}
              progress={feedStatus.itemFor(block.id)?.progress}
              onToggleDone={() => {
                if (!block.done) playCompletionFeedback();
                void planActions.toggleDone(selectedKey, block.id);
              }}
              onDelete={() => void planActions.removeBlock(selectedKey, block.id)}
              onPress={() => setEditor({ mode: "edit", dateKey: selectedKey, block })}
            />
          ))}
          {anytimePlans.length && items.length ? <Text style={styles.groupTitle}>Saat çizelgesi</Text> : null}
          {items.map(item =>
            item.kind === "block" ? (
              <BlockRow
                key={item.block.id}
                block={item.block}
                status={feedStatus.itemFor(item.block.id)?.status}
                progress={feedStatus.itemFor(item.block.id)?.progress}
                isCurrent={item.block.id === current?.id}
                onToggleDone={() => {
                  if (!item.block.done) playCompletionFeedback();
                  void planActions.toggleDone(selectedKey, item.block.id);
                }}
                onDelete={() => void planActions.removeBlock(selectedKey, item.block.id)}
                onPress={() => setEditor({ mode: "edit", dateKey: selectedKey, block: item.block })}
              />
            ) : (
              <GapRow
                key={`gap-${item.gap.start}`}
                gap={item.gap}
                onAdd={() => openCreate(item.gap.start, Math.min(60, item.gap.end - item.gap.start))}
              />
            )
          )}
        </View>
      )}

      <BlockEditorSheet target={editor} onClose={() => setEditor(null)} />
      <UndoToast toast={toast} onDismiss={dismissToast} />
    </Screen>
  );
}

function startOf(item: TimelineItem): number {
  return item.kind === "block" ? (parseClock(item.block.start) ?? 0) : item.gap.start;
}

function GapRow({ gap, onAdd }: { gap: PlanGap; onAdd: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${formatClock(gap.start)} ile ${formatClock(gap.end)} arası boş. Plan ekle`}
      onPress={onAdd}
      style={({ pressed }) => [styles.gap, pressed && styles.pressed]}
    >
      <Text style={styles.gapText}>
        {formatClock(gap.start)}–{formatClock(gap.end)} · {formatDuration(gap.end - gap.start)} boş
      </Text>
      <View style={styles.gapAction}>
        <Ionicons name="add" size={16} color={mobileTheme.colors.primary} />
        <Text style={styles.gapActionText}>Ekle</Text>
      </View>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  summaryRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  summaryCopy: { flex: 1, gap: 2 },
  dayTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, textTransform: "capitalize" },
  summaryText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  timeline: { gap: 8 },
  groupTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, marginTop: 4 },
  gap: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
  },
  gapText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  gapAction: { flexDirection: "row", alignItems: "center", gap: 2 },
  gapActionText: { ...mobileTheme.type.label, color: mobileTheme.colors.primary },
  pressed: { opacity: 0.7 },
}));
