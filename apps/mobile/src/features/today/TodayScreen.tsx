import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, RefreshControl, Text, View } from "react-native";
import {
  buildDayFeed,
  formatDuration,
  getWeekDateKeys,
  getCurrentAndNextBlock,
  getFocusTimerView,
  getRecentlyEndedBlock,
  isFeedPlanComplete,
  logicalDayKey,
  logicalMinutesOfDay,
  summarizeDayActivities,
  toDateKey,
  type DayActivity,
  type PlanBlock,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconSegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ActivityDetailSheet, useActivityActions, useDayActivities, ModuleActivityList } from "@/features/activity";
import type { ActivityChange } from "@/features/activity";
import { buildTodayCourseBlocks, useCoursesOverview } from "@/features/courses";
import { useDashboardSummary } from "@/features/dashboard";
import { useNotificationPreferences } from "@/features/notifications";
import { BlockEditorSheet, type BlockEditorTarget, PlanLogSheet, type PlanLogTarget } from "@/features/plan";
import {
  SyncIssueNotice,
  planActions,
  refreshPlansFromServer,
  useDayPlan,
  usePlanCompletionFeedback,
} from "@/features/plan";
import { useQuickAdd } from "@/features/quick-add";
import { WeeklyReviewCard } from "@/features/today/WeeklyReviewCard";
import { TodayDynamicIslandNowNextCard } from "./TodayDynamicIslandNowNextCard";
import { TodayHourlyTimelineChartCard } from "./TodayHourlyTimelineChartCard";
import { TodayModulePickerSheet } from "./TodayModulePickerSheet";
import { createEndedPlanActions, createTimelinePlanActions } from "@/features/today/endedPlanActions";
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
  const coursesOverview = useCoursesOverview();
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
  const [modulePickerOpen, setModulePickerOpen] = useState(false);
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

  const blocks = plan?.activities ?? [];
  const nowMinutes = logicalMinutesOfDay(now);
  const { blocks: todayCourseBlocks, courseMetaByBlockId } = buildTodayCourseBlocks(
    coursesOverview.data,
    todayKey,
    nowMinutes
  );
  const timelineBlocks = [...blocks, ...todayCourseBlocks];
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
  const hasEntries = timelineBlocks.length > 0 || feed.summary.extras > 0;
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
  const timelineActions = createTimelinePlanActions(todayKey, showToast);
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
    <View style={styles.container}>
      <Screen
        refreshControl={
          <RefreshControl
            refreshing={summary.isRefetching || activities.isRefetching || coursesOverview.isRefetching}
            onRefresh={() => {
              // Plan da sunucudan tazelenir; gönderilmemiş değişikliği olan gün ezilmez.
              refreshPlansFromServer();
              void Promise.all([summary.refetch(), activities.refetch(), coursesOverview.refetch()]);
            }}
            tintColor={mobileTheme.colors.primary}
          />
        }
      >
        <ScreenHeader
          eyebrow={now.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}
          title={greetingFor(now.getHours())}
          trailing={
            <View style={styles.headerTrailing}>
              <IconButton icon="apps-outline" label="Alanlar" onPress={() => setModulePickerOpen(true)} />
              <IconButton icon="flask-outline" label="Tasarım laboratuvarı" onPress={() => router.push("/test")} />
            </View>
          }
        />

        <SyncIssueNotice />

        {now.getDay() === 0 &&
        notificationPreferences.isSuccess &&
        notificationPreferences.data.weeklyReview.dismissedWeekStart !== calendarWeek[0] ? (
          <WeeklyReviewCard onPress={() => router.push("/weekly-review")} />
        ) : null}

        <TodayDynamicIslandNowNextCard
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
          onExtend={endedPlan.extend}
          onComplete={complete}
          onOpenPlan={() => router.push("/calendar")}
          onPlanTomorrow={() => router.push("/calendar")}
        />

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
            <ModuleActivityList
              summary={daySummary}
              onPress={setDetail}
              onDelete={deleteActivity}
              onOpenModules={() => setModulePickerOpen(true)}
            />
          ) : plan && !hasEntries ? (
            <EmptyState
              icon="calendar-clear-outline"
              title="Bugün için plan yok"
              message="Gününü 2–3 küçük plana böl; başlamak kolaylaşır. Alanlardan girdiğin kayıtlar da burada görünür."
              actionLabel="Günü planla"
              onAction={() => openQuickAdd("plan")}
            />
          ) : (
            <TodayHourlyTimelineChartCard
              blocks={timelineBlocks}
              courseMetaByBlockId={courseMetaByBlockId}
              nowMinutes={nowMinutes}
              currentId={runningFocus?.id}
              onToggleDone={complete}
              onPressBlock={block => {
                if (courseMetaByBlockId.has(block.id)) {
                  router.push("/courses");
                  return;
                }
                setEditor({ mode: "edit", dateKey: todayKey, block });
              }}
              onPlan={() => openQuickAdd("plan")}
              onShiftBlock={(block, minutes) => timelineActions.shift(block, minutes)}
              onSnapBlockToNow={block => nowMinutes !== undefined && timelineActions.snapToNow(block, nowMinutes)}
              onMoveBlockToTomorrow={block => timelineActions.moveToTomorrow(block)}
            />
          )}
        </View>

        <BlockEditorSheet target={editor} onClose={() => setEditor(null)} />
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
        <UndoToast toast={toast} onDismiss={dismissToast} />
      </Screen>

      {/* Başparmak hizasında yüzen hızlı alan geçişi */}
      {!modulePickerOpen ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Alanlar menüsünü aç"
          accessibilityHint="Tüm alanların ve modüllerin listesini alttan açar"
          onPress={() => setModulePickerOpen(true)}
          style={({ pressed }) => [styles.floatingModuleBtn, pressed && styles.floatingPressed]}
        >
          <Ionicons name="apps" size={18} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.floatingModuleText}>Alanlar</Text>
        </Pressable>
      ) : null}

      <TodayModulePickerSheet visible={modulePickerOpen} onClose={() => setModulePickerOpen(false)} />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flex: 1,
    position: "relative",
  },
  headerTrailing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  notice: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  noticeText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  floatingModuleBtn: {
    position: "absolute",
    bottom: 18,
    right: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.full,
    ...mobileTheme.shadow.raised,
    elevation: 8,
    zIndex: 20,
  },
  floatingPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },
  floatingModuleText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.onPrimary,
    fontWeight: "700",
  },
  pressed: { opacity: 0.75 },
  section: { gap: 8 },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
