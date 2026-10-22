import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, RefreshControl, Text, View } from "react-native";
import {
  addDaysToKey,
  buildDayFeed,
  formatDuration,
  formatDurationCompact,
  getWeekDateKeys,
  getCurrentAndNextBlock,
  getFocusTimerView,
  getRecentlyEndedBlock,
  isFeedPlanComplete,
  logicalDayKey,
  logicalMinutesOfDay,
  parseClock,
  summarizeDayActivities,
  toDateKey,
  type DayActivity,
  type FocusMode,
  type PlanBlock,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconSegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ActivityDetailSheet } from "@/features/activity/ActivityDetailSheet";
import type { ActivityChange } from "@/features/activity/activityRecords";
import { useActivityActions } from "@/features/activity/useActivityActions";
import { useDayActivities } from "@/features/activity/api";
import { ModuleActivityList } from "@/features/activity/ModuleActivityList";
import { useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { useNotificationPreferences } from "@/features/notifications/notificationPreferences";
import { BlockEditorSheet, type BlockEditorTarget } from "@/features/plan/BlockEditorSheet";
import { PlanLogSheet, type PlanLogTarget } from "@/features/plan/PlanLogSheet";
import { planActions, refreshPlansFromServer, useDayPlan } from "@/features/plan/planStore";
import { usePlanCompletionFeedback } from "@/features/plan/usePlanCompletionFeedback";
import { useQuickAdd } from "@/features/quick-add/QuickAddProvider";
import { CloseDaySheet, type CloseDayTarget } from "@/features/today/CloseDaySheet";
import { DayFeed } from "@/features/today/DayFeed";
import { DayRitualCard } from "@/features/today/DayRitualCard";
import { useDayStartSkip } from "@/features/today/dayRituals";
import { StartDaySheet } from "@/features/today/StartDaySheet";
import { WeeklyReviewCard } from "@/features/today/WeeklyReviewCard";
import { FocusCard } from "@/features/today/FocusCard";
import { FocusModeSheet } from "@/features/today/FocusModeSheet";
import { createEndedPlanActions } from "@/features/today/endedPlanActions";
import { focusTimerActions, useFocusTimer } from "@/features/today/focusTimerStore";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Gün akışının görünümü: "Akış" planları ve kayıtları saat sırasıyla, "Alanlara göre" kayıtları alan alan
 * (spor branşa göre gruplanmış) gösterir.
 */
type DayView = "feed" | "modules";

const FINISHED_FOCUS_LINGER_MINUTES = 60;
/** Kayıt silme bildiriminin kimlik öneki; bu bildirim açıkken silme "Geri al" için bekletilir. */
const DELETE_TOAST_PREFIX = "activity-delete-";

const views: readonly { value: DayView; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "feed", label: "Akış görünümü", icon: "time-outline" },
  { value: "modules", label: "Alanlara göre görünüm", icon: "grid-outline" },
];

function greetingFor(hour: number): string {
  if (hour < 5) return "İyi geceler";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  return "İyi akşamlar";
}

export function TodayScreen() {
  const playCompletionFeedback = usePlanCompletionFeedback();
  const now = useNow();
  // Gece 04:00'e kadar önceki gün sürer (geç yatanın günü yarıda bölünmez).
  const todayKey = logicalDayKey(now);
  const plan = useDayPlan(todayKey);
  const timer = useFocusTimer();
  const summary = useDashboardSummary();
  const notificationPreferences = useNotificationPreferences();
  const calendarWeek = getWeekDateKeys(toDateKey(now));
  const activities = useDayActivities(todayKey);
  const { openQuickAdd } = useQuickAdd();
  const [editor, setEditor] = useState<BlockEditorTarget | null>(null);
  const [logTarget, setLogTarget] = useState<PlanLogTarget | null>(null);
  const [detail, setDetail] = useState<DayActivity | null>(null);
  const [toast, setToast] = useState<UndoToastState>(null);
  // Silme hatası bekleyen silmeyi göndermez (hook ile döngü olurdu); hata bildirimi kapanınca `dismissToast` gönderir.
  const activityActions = useActivityActions(message => setToast({ id: `activity-error-${Date.now()}`, message }));
  const { commitRemoval } = activityActions;
  // Bekleyen silmenin "Geri al"ı bildirimiyle gider: bildirim başka bir bildirimle değişince silme askıda kalmasın
  // diye o anda gönderilir. Silme bildirimi bunu kullanmaz; `scheduleRemoval` öncekini kendisi gönderir.
  const showToast = (next: UndoToastState) => {
    commitRemoval();
    setToast(next);
  };
  const [view, setView] = useState<DayView>("feed");
  const [startDay, setStartDay] = useState<string | null>(null);
  const [closeDay, setCloseDay] = useState<CloseDayTarget | null>(null);
  const [focusModeTarget, setFocusModeTarget] = useState<{ block: PlanBlock; focusedSeconds: number } | null>(null);
  const [startSkipped, skipStart] = useDayStartSkip(todayKey);

  const blocks = plan?.activities ?? [];
  const nowMinutes = logicalMinutesOfDay(now);
  const feed = buildDayFeed(blocks, activities.data ?? [], nowMinutes);
  // Kayıtla karşılanan plan odak kartında tamamlanmış sayılır.
  const completedIds = new Set(
    [...feed.timeline, ...feed.anytime].flatMap(item =>
      item.kind === "plan" && isFeedPlanComplete(item) ? [item.block.id] : []
    )
  );
  const focusBlocks = blocks.map(block => (completedIds.has(block.id) ? { ...block, done: true } : block));
  const { current, next, anytime } = getCurrentAndNextBlock(focusBlocks, nowMinutes);
  // Süresi dolan plan "Süre doldu" haliyle odakta kalır: "Tamamla"ya basılana, sıradaki saatli plan başlayana
  // ya da bitişinden bu kadar dakika geçene kadar (kaçırılan sabah planı bütün gün odağı tutmasın).
  const endedFocus = getRecentlyEndedBlock(focusBlocks, nowMinutes, FINISHED_FOCUS_LINGER_MINUTES);
  // Duraklatılan plan, saatteki bitişi geçse de kalan süresi bitene kadar odakta kalır.
  const timerBlock =
    timer?.dateKey === todayKey
      ? blocks.find(block => block.id === timer.blockId && !block.done && !completedIds.has(block.id))
      : undefined;
  const timerView = timerBlock ? getFocusTimerView(timerBlock, todayKey, timer, now.getTime()) : null;
  const runningFocus = timerBlock && timerView && !timerView.finished ? timerBlock : current;
  // Duraklatılıp sayacı dolan plan, saatteki bitişinden bağımsız olarak "Tamamla"ya basılana kadar odakta kalır.
  const finishedTimerBlock = timerBlock && timerView?.finished ? timerBlock : undefined;
  const focus = runningFocus ?? finishedTimerBlock ?? endedFocus;
  const hasEntries = blocks.length > 0 || feed.summary.extras > 0;
  const daySummary = summarizeDayActivities(activities.data ?? []);
  // Alana bağlı, henüz karşılanmamış plan "Tamamla"da kayıt formunu açar; diğerleri tek dokunuşla işaretlenir.
  const complete = (block: PlanBlock) => {
    if (block.link && !block.done && !completedIds.has(block.id)) setLogTarget({ dateKey: todayKey, block });
    else {
      if (!block.done && !completedIds.has(block.id)) playCompletionFeedback();
      void planActions.toggleDone(todayKey, block.id);
    }
  };
  // Odak sayacından bitirme: alana bağlı planda kayıt formu odakta geçen süreyle açılır; süre kaydetmeden önce
  // görünür ve değiştirilebilir.
  const finish = (block: PlanBlock, minutes: number) => {
    if (block.link && !block.done && !completedIds.has(block.id)) {
      setLogTarget({ dateKey: todayKey, block, minutes });
      return;
    }
    if (!block.done && !completedIds.has(block.id)) {
      playCompletionFeedback();
      void planActions.setDone(todayKey, block.id, true);
    }
    // Sayaç kendiliğinden başlar, cihazda yalnız duraklatma saklanır. Kaydı olmayan planda süre yalnız saatten
    // hesaplanmıştır (uygulama hiç açılmamış olabilir); bildirim odak süresi iddia etmez.
    const tracked = timer?.dateKey === todayKey && timer.blockId === block.id;
    // Başka bir planın duraklatma kaydı silinmez; o plan odağa dönünce kalan süresi doğru kalır.
    if (tracked) focusTimerActions.clear();
    showToast({
      id: `focus-${block.id}`,
      message: tracked ? `“${block.title}” bitti · ${formatDuration(minutes)} odak.` : `“${block.title}” tamamlandı.`,
    });
  };
  const endedPlan = createEndedPlanActions(todayKey, focus, timer, showToast);
  // Düzeltme kaydedilince "Geri al" eski değerleri yeniden gönderir.
  const saveActivity = async (item: DayActivity, change: ActivityChange) => {
    await activityActions.adjust.mutateAsync({ item, change });
    const previous: ActivityChange = {
      ...(change.occurredAt ? { occurredAt: item.occurredAt } : {}),
      ...(change.durationMinutes !== undefined ? { durationMinutes: item.durationMinutes } : {}),
    };
    // Kayıt sürerken başka bir kayıt açıldıysa o panel açık kalır.
    setDetail(current => (current && current.module === item.module && current.id === item.id ? null : current));
    showToast({
      id: `activity-edit-${Date.now()}`,
      message: `“${item.title}” güncellendi.`,
      onUndo: () =>
        activityActions.adjust.mutate(
          { item: { ...item, ...change }, change: previous },
          { onError: () => showToast({ id: `activity-error-${Date.now()}`, message: "Değişiklik geri alınamadı." }) }
        ),
    });
  };
  // Satırdaki onaylı silme: panel bu kayıttaysa kapanır, "Geri al" bildirimi süresince silme bekler.
  const deleteActivity = (item: DayActivity) => {
    setDetail(current => (current && current.module === item.module && current.id === item.id ? null : current));
    setToast({
      id: `${DELETE_TOAST_PREFIX}${item.module}-${item.id}`,
      message: `“${item.title}” silindi.`,
      onUndo: activityActions.scheduleRemoval(item),
    });
  };
  // Bildirim kapanınca (geri alınmadıysa) bekleyen silme sunucuya gider. Sabit referans, bildirimin
  // süresinin her yeniden çizimde sıfırlanmasını önler.
  const dismissToast = useCallback(() => {
    commitRemoval();
    setToast(null);
  }, [commitRemoval]);
  // Başka bir bildirim silme bildiriminin yerini alınca onun "Geri al"ı kaybolur; bekleyen silme o anda gönderilir,
  // yeni bildirim kapanana kadar askıda kalmaz. Bekleyen silme yoksa `commitRemoval` bir şey yapmaz.
  const showsDeleteToast = toast?.id.startsWith(DELETE_TOAST_PREFIX) ?? false;
  useEffect(() => {
    if (!showsDeleteToast) commitRemoval();
  }, [showsDeleteToast, commitRemoval]);

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={summary.isRefetching || activities.isRefetching}
          onRefresh={() => {
            // Plan da sunucudan tazelenir; gönderilmemiş değişikliği olan gün ezilmez.
            refreshPlansFromServer();
            void Promise.all([summary.refetch(), activities.refetch()]);
          }}
          tintColor={mobileTheme.colors.primary}
        />
      }
    >
      <ScreenHeader
        eyebrow={now.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}
        title={greetingFor(now.getHours())}
        trailing={
          <IconButton icon="person-outline" label="Profil ve ayarlar" onPress={() => router.push("/profile")} />
        }
      />

      <DayRitualCard
        rituals={plan?.rituals}
        sleep={plan?.sleep ?? "23:00"}
        nowMinutes={nowMinutes}
        hasProgress={feed.summary.completedPlans > 0 || (activities.data?.length ?? 0) > 0}
        startSkipped={startSkipped}
        onStart={() => setStartDay(todayKey)}
        onSkipStart={skipStart}
        onCloseDay={() => setCloseDay({ dateKey: todayKey, feed, activities: activities.data ?? [] })}
      />

      {now.getDay() === 0 &&
      notificationPreferences.isSuccess &&
      notificationPreferences.data.weeklyReview.dismissedWeekStart !== calendarWeek[0] ? (
        <WeeklyReviewCard onPress={() => router.push("/weekly-review")} />
      ) : null}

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
        onChooseMode={(block, focusedSeconds) => setFocusModeTarget({ block, focusedSeconds })}
        onStartBreak={() => focusTimerActions.startBreak()}
        onContinue={(block, mode, focusedSeconds) =>
          focusTimerActions.startSession(todayKey, block.id, mode, focusedSeconds)
        }
        onExtend={endedPlan.extend}
        onMoveToTomorrow={endedPlan.moveToTomorrow}
        onComplete={complete}
        onPlan={() => openQuickAdd("plan")}
        onOpenPlan={() => router.push("/plan")}
        onPlanTomorrow={() => openPlanTomorrow(todayKey)}
      />

      <View style={styles.stats}>
        <StatTile label="Plan" value={blocks.length ? `${feed.summary.completedPlans}/${blocks.length}` : "—"} />
        <StatTile label="Ekstra" value={activities.data ? String(feed.summary.extras) : "—"} />
        <StatTile label="Çalışma" value={summary.data ? formatDurationCompact(summary.data.todayMinutes) : "—"} />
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
        <SectionHeader
          title="Gün akışı"
          trailing={hasEntries ? <IconSegmentedControl options={views} value={view} onChange={setView} /> : null}
        />
        {view === "modules" && hasEntries ? (
          daySummary.items.length ? (
            <ModuleActivityList summary={daySummary} onPress={setDetail} onDelete={deleteActivity} />
          ) : activities.isSuccess ? (
            <Text style={styles.muted}>Bugün henüz alan kaydı yok; planlar akış görünümünde.</Text>
          ) : null
        ) : plan && !hasEntries ? (
          <EmptyState
            icon="calendar-clear-outline"
            title="Bugün için plan yok"
            message="Gününü 2–3 küçük plana böl; başlamak kolaylaşır. Alanlardan girdiğin kayıtlar da burada görünür."
            actionLabel="Günü planla"
            onAction={() => openQuickAdd("plan")}
          />
        ) : (
          <DayFeed
            feed={feed}
            nowMinutes={nowMinutes}
            latestFirst
            currentId={runningFocus?.id}
            handlers={{
              onToggleDone: complete,
              onDelete: block => void planActions.removeBlock(todayKey, block.id),
              onPress: block => setEditor({ mode: "edit", dateKey: todayKey, block }),
            }}
            onActivityPress={setDetail}
            onActivityDelete={deleteActivity}
          />
        )}
      </View>

      {next && !runningFocus ? (
        <Text style={styles.footnote}>
          Sıradaki plana {formatDuration((parseClock(next.start) ?? nowMinutes) - nowMinutes)} var.
        </Text>
      ) : null}

      <BlockEditorSheet target={editor} onClose={() => setEditor(null)} />
      <FocusModeSheet
        visible={focusModeTarget !== null}
        onClose={() => setFocusModeTarget(null)}
        onSelect={(mode: FocusMode) => {
          if (focusModeTarget) {
            focusTimerActions.startSession(todayKey, focusModeTarget.block.id, mode, focusModeTarget.focusedSeconds);
          }
          setFocusModeTarget(null);
        }}
      />
      <PlanLogSheet
        target={logTarget}
        onClose={() => setLogTarget(null)}
        onCompletionFeedback={playCompletionFeedback}
        dayPlans={blocks}
        onDone={message => {
          // Sayaçtan "Bitir" ile açıldıysa kayıt hedefi karşılamasa da (erken bitirme) plan tamamlanır; yoksa plan
          // "kısmi" kalır, saat aralığı sürdüğü için sayaç kaldığı yerden yeniden görünür.
          if (logTarget?.minutes !== undefined) {
            playCompletionFeedback();
            void planActions.setDone(logTarget.dateKey, logTarget.block.id, true);
          }
          if (timer && logTarget?.block.id === timer.blockId) focusTimerActions.clear();
          setLogTarget(null);
          showToast({ id: `plan-log-${Date.now()}`, message });
        }}
      />
      <ActivityDetailSheet target={detail} onClose={() => setDetail(null)} onSave={saveActivity} />
      <StartDaySheet
        dateKey={startDay}
        onClose={() => setStartDay(null)}
        onDone={message => {
          setStartDay(null);
          showToast({ id: `start-${Date.now()}`, message });
        }}
      />
      <CloseDaySheet
        target={closeDay}
        onClose={() => setCloseDay(null)}
        onPlanTomorrow={openPlanTomorrow}
        onDone={message => {
          setCloseDay(null);
          showToast({ id: `close-${Date.now()}`, message });
        }}
      />
      <UndoToast toast={toast} onDismiss={dismissToast} />
    </Screen>
  );
}

function openPlanTomorrow(dateKey: string) {
  router.push({ pathname: "/plan", params: { date: addDaysToKey(dateKey, 1) } });
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statTile} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text numberOfLines={2} style={styles.statValue}>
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
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  footnote: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));
