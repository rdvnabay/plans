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
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconSegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useActivityActions, useDayActivities, ModuleActivityList } from "@/features/activity";
import { buildTodayCourseBlocks, useCoursesOverview } from "@/features/courses";
import { useDashboardSummary } from "@/features/dashboard";
import { useNotificationPreferences } from "@/features/notifications";
import { BlockEditorSheet, type BlockEditorTarget } from "@/features/plan";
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

  const blocks = plan?.activities ?? [];
  const nowMinutes = logicalMinutesOfDay(now);
  const { blocks: todayCourseBlocks, courseMetaByBlockId } = buildTodayCourseBlocks(
    coursesOverview.data,
    todayKey,
    nowMinutes
  );
  const timelineBlocks = [...blocks, ...todayCourseBlocks];
  const feed = buildDayFeed(timelineBlocks, activities.data ?? [], nowMinutes);
  const feedItems = [...feed.timeline, ...feed.anytime];
  const fulfilledIds = new Set(
    feedItems.flatMap(item => (item.kind === "plan" && item.status === "fulfilled" ? [item.block.id] : []))
  );
  // Kayıtla karşılanan plan odak kartında tamamlanmış sayılır.
  const completedIds = new Set(
    feedItems.flatMap(item => (item.kind === "plan" && isFeedPlanComplete(item) ? [item.block.id] : []))
  );
  const focusBlocks = blocks.map(block => (completedIds.has(block.id) ? { ...block, done: true } : block));
  const modulePlanBlocks = timelineBlocks.map(block => (completedIds.has(block.id) ? { ...block, done: true } : block));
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
  const hasEntries = timelineBlocks.length > 0 || (activities.data?.length ?? 0) > 0;
  const daySummary = summarizeDayActivities(activities.data ?? []);
  // Yuvarlak butona basıldığında tüm planlar (alana bağlı olanlar dahil) tek dokunuşla tamamlanır/geri alınır.
  const complete = (block: PlanBlock) => {
    const rawBlock = blocks.find(item => item.id === block.id) ?? block;
    const isFulfilled = fulfilledIds.has(rawBlock.id);
    if (rawBlock.done) {
      void planActions.setDone(todayKey, rawBlock.id, false);
      if (isFulfilled) {
        showToast({
          id: `fulfilled-${rawBlock.id}`,
          message: `“${rawBlock.title}” girilen kayıtla tamamlanmış durumda.`,
        });
      }
      return;
    }
    if (isFulfilled) {
      showToast({
        id: `fulfilled-${rawBlock.id}`,
        message: `“${rawBlock.title}” girilen kayıtla tamamlandı.`,
      });
      return;
    }
    playCompletionFeedback();
    void planActions.setDone(todayKey, rawBlock.id, true);
  };
  // Odak sayacından bitirme: alana bağlı planda birleşik plan paneli ilerleme kaydı sekmesiyle açılır.
  const finish = (block: PlanBlock, minutes: number) => {
    const rawBlock = blocks.find(item => item.id === block.id) ?? block;
    if (rawBlock.link && !rawBlock.done && !completedIds.has(rawBlock.id)) {
      setEditor({
        mode: "edit",
        dateKey: todayKey,
        block: rawBlock,
        isCompleted: completedIds.has(rawBlock.id),
        initialTab: "log",
        focusMinutes: minutes,
      });
      return;
    }
    if (!rawBlock.done && !completedIds.has(rawBlock.id)) {
      playCompletionFeedback();
      void planActions.setDone(todayKey, rawBlock.id, true);
    }
    const tracked = timer?.dateKey === todayKey && timer.blockId === rawBlock.id;
    if (tracked) focusTimerActions.clear();
    showToast({
      id: `focus-${rawBlock.id}`,
      message: tracked
        ? `“${rawBlock.title}” bitti · ${formatDuration(minutes)} odak.`
        : `“${rawBlock.title}” tamamlandı.`,
    });
  };
  const endedPlan = createEndedPlanActions(todayKey, focus, timer, showToast);
  const timelineActions = createTimelinePlanActions(todayKey, showToast);
  // Satırdaki onaylı silme: "Geri al" bildirimi süresince silme bekler.
  const deleteActivity = (item: DayActivity) => {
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
          trailing={<IconButton icon="person-outline" label="Profil" onPress={() => router.push("/profile")} />}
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
              plans={modulePlanBlocks}
              courseMetaByBlockId={courseMetaByBlockId}
              onToggleDone={complete}
              onPressBlock={block => {
                if (courseMetaByBlockId.has(block.id)) {
                  router.push("/courses");
                  return;
                }
                const rawBlock = blocks.find(item => item.id === block.id) ?? block;
                setEditor({
                  mode: "edit",
                  dateKey: todayKey,
                  block: rawBlock,
                  isCompleted: completedIds.has(rawBlock.id),
                });
              }}
              onDelete={deleteActivity}
              onOpenModules={() => router.push("/areas")}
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
              feed={feed}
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
                const rawBlock = blocks.find(item => item.id === block.id) ?? block;
                setEditor({
                  mode: "edit",
                  dateKey: todayKey,
                  block: rawBlock,
                  isCompleted: completedIds.has(rawBlock.id),
                });
              }}
              onPressFreeSlot={(startMinutes, durationMinutes) =>
                setEditor({
                  mode: "create",
                  dateKey: todayKey,
                  start: startMinutes,
                  duration: durationMinutes,
                })
              }
              onPlan={() => openQuickAdd("plan")}
              onDeleteActivity={deleteActivity}
            />
          )}
        </View>

        <BlockEditorSheet
          target={editor}
          onClose={() => setEditor(null)}
          onMoveToTomorrow={block => timelineActions.moveToTomorrow(block)}
          onCompletionFeedback={playCompletionFeedback}
          onLogged={message => {
            if (timer && editor?.mode === "edit" && editor.block.id === timer.blockId) {
              focusTimerActions.clear();
            }
            showToast({ id: `plan-log-${Date.now()}`, message });
          }}
        />
        <UndoToast toast={toast} onDismiss={dismissToast} />
        {/* FAB için alt kaydırma payı */}
        <View style={styles.bottomSpacer} />
      </Screen>

      {/* Başparmak hizasında yüzen hızlı ekle (FAB) butonu */}
      <FloatingActionButton
        label="Hızlı ekle"
        hint="Yaptığın bir işi kaydeder ya da bugüne plan ekler"
        onPress={() => openQuickAdd()}
        bottomOffset={20}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flex: 1,
    position: "relative",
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
  bottomSpacer: {
    height: 72,
  },
  pressed: { opacity: 0.75 },
  section: { gap: 8 },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
