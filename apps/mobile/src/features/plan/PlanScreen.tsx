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
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { BlockEditorSheet, type BlockEditorTarget } from "@/features/plan/BlockEditorSheet";
import { BlockRow } from "@/features/plan/BlockRow";
import { PlanLoadAdvice } from "@/features/plan/PlanLoadAdvice";
import { planActions, useDayPlan, useDayPlans } from "@/features/plan/planStore";
import { usePlanCompletionFeedback } from "@/features/plan/usePlanCompletionFeedback";
import { SyncIssueNotice } from "@/features/plan/SyncIssueNotice";
import { usePlanFeedStatus } from "@/features/plan/usePlanFeedStatus";
import { WeekStrip } from "@/features/plan/WeekStrip";
import {
  PlanCircularClockDialCard,
  PlanDeepVsShallowRatioCard,
  PlanEnergyBiorhythmCurveCard,
  PlanSmartPrioritiesCard,
  PlanSmartRescheduleCard,
} from "@/features/plan/widgets";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";

type TimelineItem = { kind: "block"; block: PlanBlock } | { kind: "gap"; gap: PlanGap };

/**
 * Plan Ekranı (Modern Zaman Bloklama & Sirkadiyen Planlama Merkezi):
 *
 * Kademeli Bilgi Sunumu (Progressive Disclosure):
 * 1. BİRİNCİL ÖNCELİKLİ ALAN (Ana Akış - Günlük Eylem & Çizelge):
 *    - İnteraktif Hafta Şeridi (WeekStrip) & Gün Özeti
 *    - Günün 3 Stratejik Önceliği (MITs)
 *    - Zaman Blokları & Boşluklar (Timeline & Gaps)
 *    - Akıllı Akış Kaydırma & Telafi (Reschedule)
 *    - Analitik Teaser Köprü Kartı
 *
 * 2. İKİNCİL ÖNCELİKLİ ALAN (Arka Plan / Biyoritim & Analitik Sheet):
 *    - 24 Saatlik Gün Kadranı & Fazları
 *    - Derin vs. Sığ İş Dengesi
 *    - Sirkadiyen Enerji Eğrisi & Biyoritim
 */
export function PlanScreen() {
  const playCompletionFeedback = usePlanCompletionFeedback();
  const now = useNow();
  const todayKey = logicalDayKey(now);
  const params = useLocalSearchParams<{ date?: string }>();
  const requestedKey = isDateKey(params.date) ? params.date : undefined;
  const [selectedKey, setSelectedKey] = useState(requestedKey ?? todayKey);
  const [appliedKey, setAppliedKey] = useState(requestedKey);

  if (requestedKey !== appliedKey) {
    setAppliedKey(requestedKey);
    if (requestedKey) setSelectedKey(requestedKey);
  }

  const [shownTodayKey, setShownTodayKey] = useState(todayKey);
  if (todayKey !== shownTodayKey) {
    setShownTodayKey(todayKey);
    setSelectedKey(current => (current === shownTodayKey ? todayKey : current));
  }

  useEffect(() => {
    if (params.date) router.setParams({ date: undefined });
  }, [params.date]);

  const [editor, setEditor] = useState<BlockEditorTarget | null>(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const plan = useDayPlan(selectedKey) ?? createEmptyDayPlan();
  const weekPlans = useDayPlans(getWeekDateKeys(selectedKey));
  const isToday = selectedKey === todayKey;
  const nowMinutes = logicalMinutesOfDay(now);
  const feedStatus = usePlanFeedStatus(selectedKey, todayKey, plan.activities, nowMinutes);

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
    <View style={styles.root}>
      <Screen>
        {/* Header Bar */}
        <View style={styles.header}>
          <View style={styles.headerTitleGroup}>
            <Text style={styles.headerEyebrow}>
              {fromDateKey(selectedKey).toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}
            </Text>
            <Text accessibilityRole="header" style={styles.title}>
              Plan
            </Text>
          </View>

          <View style={styles.headerActions}>
            <IconButton
              icon="stats-chart-outline"
              label="Plan Analitiği & Biyoritim"
              variant="plain"
              onPress={() => setAnalyticsOpen(true)}
            />
            <IconButton icon="add" label="Seçili güne plan ekle" variant="filled" onPress={() => openCreate()} />
          </View>
        </View>

        <SyncIssueNotice />

        {/* 1. İnteraktif Hafta Şeridi */}
        <WeekStrip selectedKey={selectedKey} todayKey={todayKey} plans={weekPlans} onSelect={setSelectedKey} />

        {/* Gün Özeti Satırı */}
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

        {/* Plan Yükü Uyarısı (Gerektiğinde) */}
        <PlanLoadAdvice
          dateKey={selectedKey}
          isPast={selectedKey < todayKey}
          plan={plan}
          isComplete={feedStatus.isComplete}
          showToast={setToast}
        />

        {/* 2. Günün 3 Stratejik Önceliği (MITs) */}
        <PlanSmartPrioritiesCard />

        {/* 3. Görsel Zaman Blokları & Çizelge */}
        <View style={styles.timelineSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Zaman Çizelgesi</Text>
            <Pressable
              hitSlop={8}
              onPress={() => openCreate()}
              accessibilityRole="button"
              accessibilityLabel="Yeni blok ekle"
            >
              <Text style={styles.sectionActionText}>+ Blok Ekle</Text>
            </Pressable>
          </View>

          {plan.activities.length === 0 ? (
            <EmptyState
              icon="calendar-clear-outline"
              title="Bu gün boş"
              message="Önemli işini en verimli saatine yerleştir; geri kalanını boşluklara dağıt."
              actionLabel="Plan ekle"
              onAction={() => openCreate()}
            />
          ) : (
            <View style={styles.timelineList}>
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
        </View>

        {/* 4. Akıllı Akış Kaydırma & Telafi */}
        <PlanSmartRescheduleCard />

        {/* 5. İkincil Alan Köprüsü (Biyoritim & Analitik Teaser Kartı) */}
        <Card style={styles.analyticsBridgeCard}>
          <View style={styles.bridgeHeader}>
            <View style={styles.bridgeIconBadge}>
              <Ionicons name="pulse" size={18} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.bridgeTitleGroup}>
              <Text style={styles.bridgeTitle}>Biyoritim & Plan Analitiği</Text>
              <Text style={styles.bridgeSubtitle}>24 saat kadranı, derin odak oranı ve enerji eğrisi</Text>
            </View>
          </View>

          <View style={styles.bridgeMetricsRow}>
            <View style={styles.bridgeMetricItem}>
              <Text style={styles.bridgeMetricValue}>84 / 100</Text>
              <Text style={styles.bridgeMetricLabel}>Odak Skoru</Text>
            </View>
            <View style={styles.bridgeMetricDivider} />
            <View style={styles.bridgeMetricItem}>
              <Text style={styles.bridgeMetricValue}>%88</Text>
              <Text style={styles.bridgeMetricLabel}>Derin Çalışma</Text>
            </View>
            <View style={styles.bridgeMetricDivider} />
            <View style={styles.bridgeMetricItem}>
              <Text style={styles.bridgeMetricValue}>Zirve</Text>
              <Text style={styles.bridgeMetricLabel}>Enerji Uyumu</Text>
            </View>
          </View>

          <Pressable
            style={styles.bridgeButton}
            onPress={() => setAnalyticsOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Plan analitiği ve biyoritmi incele"
          >
            <Text style={styles.bridgeButtonText}>Tüm Biyoritim & Analitiği İncele</Text>
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
          </Pressable>
        </Card>
      </Screen>

      {/* Plan Düzenleyici & Oluşturucu Paneli */}
      <BlockEditorSheet target={editor} onClose={() => setEditor(null)} />

      {/* İkincil Alan: Plan Analitiği & Biyoritim Paneli */}
      <Sheet visible={analyticsOpen} title="Plan Analitiği & Sirkadiyen Ritim" onClose={() => setAnalyticsOpen(false)}>
        <View style={styles.analyticsSheetContent}>
          <PlanCircularClockDialCard />
          <PlanDeepVsShallowRatioCard />
          <PlanEnergyBiorhythmCurveCard />
        </View>
      </Sheet>

      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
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
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  headerTitleGroup: { gap: 1 },
  headerEyebrow: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textTransform: "capitalize",
  },
  title: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 4,
  },
  summaryCopy: { flex: 1, gap: 2 },
  dayTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, textTransform: "capitalize" },
  summaryText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },

  timelineSection: {
    gap: 10,
    marginTop: 4,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  sectionTitle: {
    ...mobileTheme.type.title,
    fontSize: 18,
    lineHeight: 22,
    color: mobileTheme.colors.text,
  },
  sectionActionText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },

  timelineList: { gap: 8 },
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

  // İkincil Alan Teaser Köprü Kartı
  analyticsBridgeCard: {
    padding: 16,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 14,
    marginVertical: 4,
  },
  bridgeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  bridgeIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  bridgeTitleGroup: { flex: 1 },
  bridgeTitle: { ...mobileTheme.type.body, fontWeight: "700", color: mobileTheme.colors.text },
  bridgeSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, marginTop: 1 },

  bridgeMetricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  bridgeMetricItem: { alignItems: "center", flex: 1 },
  bridgeMetricValue: { ...mobileTheme.type.body, fontWeight: "800", color: mobileTheme.colors.text },
  bridgeMetricLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  bridgeMetricDivider: { width: 1, height: 24, backgroundColor: mobileTheme.colors.border },

  bridgeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 12,
  },
  bridgeButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },

  analyticsSheetContent: {
    gap: 16,
    paddingBottom: 32,
  },
}));
