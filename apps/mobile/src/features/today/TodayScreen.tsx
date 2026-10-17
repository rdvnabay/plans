import { useState } from "react";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import {
  buildDayFeed,
  formatDuration,
  formatDurationCompact,
  getCurrentAndNextBlock,
  getFocusTimerView,
  isFeedPlanComplete,
  parseClock,
  toDateKey,
  type PlanBlock,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useDayActivities } from "@/features/activity/api";
import { useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { getVisibleModules } from "@/features/modules/moduleCatalog";
import { BlockEditorSheet, type BlockEditorTarget } from "@/features/plan/BlockEditorSheet";
import { PlanLogSheet, type PlanLogTarget } from "@/features/plan/PlanLogSheet";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { useQuickAdd } from "@/features/quick-add/QuickAddProvider";
import { DayFeed } from "@/features/today/DayFeed";
import { FocusCard } from "@/features/today/FocusCard";
import { focusTimerActions, useFocusTimer } from "@/features/today/focusTimerStore";
import { minutesOfDay, useNow } from "@/hooks/useNow";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";

function greetingFor(hour: number): string {
  if (hour < 5) return "İyi geceler";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  return "İyi akşamlar";
}

export function TodayScreen() {
  const now = useNow();
  const todayKey = toDateKey(now);
  const plan = useDayPlan(todayKey);
  const timer = useFocusTimer();
  const summary = useDashboardSummary();
  const activities = useDayActivities(todayKey);
  const { enabledModules } = useMobilePreferences();
  const { openQuickAdd } = useQuickAdd();
  const [editor, setEditor] = useState<BlockEditorTarget | null>(null);
  const [logTarget, setLogTarget] = useState<PlanLogTarget | null>(null);
  const [toast, setToast] = useState<UndoToastState>(null);

  const blocks = plan?.activities ?? [];
  const nowMinutes = minutesOfDay(now);
  const feed = buildDayFeed(blocks, activities.data ?? [], nowMinutes);
  // Kayıtla karşılanan plan odak kartında tamamlanmış sayılır.
  const completedIds = new Set(
    [...feed.timeline, ...feed.anytime].flatMap(item => (item.kind === "plan" && isFeedPlanComplete(item) ? [item.block.id] : []))
  );
  const { current, next, anytime } = getCurrentAndNextBlock(
    blocks.map(block => (completedIds.has(block.id) ? { ...block, done: true } : block)),
    nowMinutes
  );
  // Duraklatılan plan, saatteki bitişi geçse de kalan süresi bitene kadar odakta kalır.
  const timerBlock =
    timer?.dateKey === todayKey
      ? blocks.find(block => block.id === timer.blockId && !block.done && !completedIds.has(block.id))
      : undefined;
  const timerView = timerBlock ? getFocusTimerView(timerBlock, todayKey, timer, now.getTime()) : null;
  const focus = timerBlock && timerView && !timerView.finished ? timerBlock : current;
  const hasEntries = blocks.length > 0 || feed.summary.extras > 0;
  // Alana bağlı, henüz karşılanmamış plan "Tamamla"da kayıt formunu açar; diğerleri tek dokunuşla işaretlenir.
  const complete = (block: PlanBlock) => {
    if (block.link && !block.done && !completedIds.has(block.id)) setLogTarget({ dateKey: todayKey, block });
    else void planActions.toggleDone(todayKey, block.id);
  };
  // Odak sayacından bitirme: alana bağlı planda kayıt formu odakta geçen süreyle açılır.
  const finish = (block: PlanBlock, minutes: number) => {
    if (block.link && !block.done && !completedIds.has(block.id)) {
      setLogTarget({ dateKey: todayKey, block, minutes });
      return;
    }
    if (!block.done && !completedIds.has(block.id)) void planActions.toggleDone(todayKey, block.id);
    focusTimerActions.clear();
    setToast({ id: `focus-${block.id}`, message: `“${block.title}” bitti · ${formatDuration(minutes)} odak.` });
  };
  const modules = getVisibleModules(enabledModules);

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={summary.isRefetching || activities.isRefetching}
          onRefresh={() => void Promise.all([summary.refetch(), activities.refetch()])}
          tintColor={mobileTheme.colors.primary}
        />
      }
    >
      <ScreenHeader
        eyebrow={now.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}
        title={greetingFor(now.getHours())}
        trailing={<IconButton icon="person-outline" label="Profil ve ayarlar" onPress={() => router.push("/profile")} />}
      />

      <FocusCard
        current={focus}
        next={next}
        anytime={anytime}
        nowMinutes={nowMinutes}
        hasBlocks={blocks.length > 0}
        dateKey={todayKey}
        timer={timer}
        onPause={block => focusTimerActions.pause(todayKey, block.id)}
        onResume={focusTimerActions.resume}
        onFinish={finish}
        onComplete={complete}
        onPlan={() => openQuickAdd()}
        onOpenPlan={() => router.push("/plan")}
      />

      <View style={styles.stats}>
        <StatTile label="Plan" value={blocks.length ? `${feed.summary.completedPlans}/${blocks.length}` : "—"} />
        <StatTile label="Ekstra" value={activities.data ? String(feed.summary.extras) : "—"} />
        <StatTile
          label="Çalışma"
          value={summary.data ? formatDurationCompact(summary.data.todayMinutes) : "—"}
        />
      </View>
      {summary.isError || activities.isError ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => void Promise.all([summary.refetch(), activities.refetch()])}
          style={styles.notice}
        >
          <Ionicons name="cloud-offline-outline" size={18} color={mobileTheme.colors.textSecondary} />
          <Text style={styles.noticeText}>Kayıtlar alınamadı. Yenilemek için dokun.</Text>
        </Pressable>
      ) : null}

      <View style={styles.section}>
        <SectionHeader title="Gün akışı" actionLabel="Planı aç" onAction={() => router.push("/plan")} />
        {plan && !hasEntries ? (
          <EmptyState
            icon="calendar-clear-outline"
            title="Bugün için plan yok"
            message="Gününü 2–3 küçük plana böl; başlamak kolaylaşır. Ortadaki + ile ekleyebilirsin. Alanlardan girdiğin kayıtlar da burada görünür."
          />
        ) : (
          <DayFeed
            feed={feed}
            nowMinutes={nowMinutes}
            currentId={focus?.id}
            handlers={{
              onToggleDone: complete,
              onDelete: block => void planActions.removeBlock(todayKey, block.id),
              onPress: block => setEditor({ mode: "edit", dateKey: todayKey, block }),
            }}
          />
        )}
      </View>

      {modules.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="Hızlı kayıt" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shortcuts}>
            {modules.map(entry => (
              <Pressable
                key={entry.key}
                accessibilityRole="button"
                accessibilityLabel={`${entry.actionLabel}, ${entry.title}`}
                onPress={() => router.push(entry.route)}
                style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
              >
                <View style={[styles.shortcutIcon, { backgroundColor: entry.tint }]}>
                  <Ionicons name={entry.icon} size={22} color={entry.color} />
                </View>
                <Text numberOfLines={2} style={styles.shortcutLabel}>
                  {entry.actionLabel}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {next && !focus ? (
        <Text style={styles.footnote}>
          Sıradaki plana {formatDuration((parseClock(next.start) ?? nowMinutes) - nowMinutes)} var.
        </Text>
      ) : null}

      <BlockEditorSheet target={editor} onClose={() => setEditor(null)} />
      <PlanLogSheet
        target={logTarget}
        onClose={() => setLogTarget(null)}
        onDone={message => {
          if (timer && logTarget?.block.id === timer.blockId) focusTimerActions.clear();
          setLogTarget(null);
          setToast({ id: `plan-log-${Date.now()}`, message });
        }}
      />
      <UndoToast toast={toast} onDismiss={() => setToast(null)} />
    </Screen>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statTile} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.statValue}>
        {value}
      </Text>
      <Text numberOfLines={1} style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  stats: { flexDirection: "row", gap: 8 },
  statTile: {
    flex: 1,
    minHeight: 72,
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  statValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  statLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  notice: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: -8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  noticeText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  section: { gap: 8 },
  shortcuts: { gap: 10, paddingRight: 4 },
  shortcut: {
    width: 104,
    minHeight: 104,
    justifyContent: "space-between",
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  shortcutIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 13 },
  shortcutLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  pressed: { opacity: 0.7 },
  footnote: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));
