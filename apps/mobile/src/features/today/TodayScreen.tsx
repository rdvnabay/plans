import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, RefreshControl, Text, View } from "react-native";
import {
  formatDuration,
  getWeekDateKeys,
  getCurrentAndNextBlock,
  getFocusTimerView,
  getRecentlyEndedBlock,
  toDateKey,
  type PlanBlock,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { UndoToast } from "@/components/ui/UndoToast";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useDashboardSummary } from "@/features/dashboard";
import { useNotificationPreferences } from "@/features/notifications";
import { BlockEditorSheet, SyncIssueNotice, planActions, refreshPlansFromServer } from "@/features/plan";
import { useQuickAdd } from "@/features/quick-add";
import { WeeklyReviewCard } from "@/features/today/WeeklyReviewCard";
import { createEndedPlanActions } from "@/features/today/endedPlanActions";
import { focusTimerActions, useFocusTimer } from "@/features/today/focusTimerStore";
import { mobileTheme, themedStyles } from "@/theme";
import { DayFlowSection } from "./DayFlowSection";
import { TodayDynamicIslandNowNextCard } from "./TodayDynamicIslandNowNextCard";
import { useDayFlow } from "./useDayFlow";

const FINISHED_FOCUS_LINGER_MINUTES = 60;

function greetingFor(hour: number): string {
  if (hour < 5) return "İyi geceler";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  return "İyi akşamlar";
}

export function TodayScreen() {
  const flow = useDayFlow();
  const {
    todayKey,
    now,
    nowMinutes,
    blocks,
    completedIds,
    activitiesQuery: activities,
    coursesOverview,
    editor,
    setEditor,
    toast,
    showToast,
    dismissToast,
    complete,
    moveToTomorrow,
    handleEditorLogged,
    playCompletionFeedback,
  } = flow;

  const timer = useFocusTimer();
  const summary = useDashboardSummary();
  const notificationPreferences = useNotificationPreferences();
  const calendarWeek = getWeekDateKeys(toDateKey(now));
  const { openQuickAdd } = useQuickAdd();

  // Kayıtla karşılanan plan odak kartında tamamlanmış sayılır.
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

        <DayFlowSection flow={flow} currentId={runningFocus?.id} />

        <BlockEditorSheet
          target={editor}
          onClose={() => setEditor(null)}
          onMoveToTomorrow={moveToTomorrow}
          onCompletionFeedback={playCompletionFeedback}
          onLogged={handleEditorLogged}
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
}));
