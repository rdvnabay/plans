import {
  buildDayFeed,
  focusedMinutes,
  formatDuration,
  getCurrentAndNextBlock,
  getFocusTimerView,
  getRecentlyEndedBlock,
  isFeedPlanComplete,
  logicalMinutesOfDay,
  type CustomFocusDurations,
  type FocusMode,
  type FocusTimerState,
  type PlanBlock,
} from "@personalhub/shared";
import { useDayActivities } from "@/features/activity";
import { buildTodayCourseBlocks } from "@/features/courses";
import { planActions, useDayPlan } from "@/features/plan";
import { createEndedPlanActions } from "@/features/today/endedPlanActions";
import { focusTimerActions, useFocusTimer } from "@/features/today/focusTimerStore";
import type { DayFlowController } from "@/features/today/useDayFlow";

const FINISHED_FOCUS_LINGER_MINUTES = 60;

export type TodayLiveFocusController = {
  todayKey: string;
  timer: FocusTimerState | null;
  focus: PlanBlock | undefined;
  next: PlanBlock | undefined;
  anytime: PlanBlock | undefined;
  runningFocusId: string | undefined;
  todayNowMinutes: number;
  hasDockContent: boolean;
  onPause: (block: PlanBlock) => void;
  onResume: () => void;
  onFinish: (block: PlanBlock, minutes: number) => void;
  onExtend: ((block: PlanBlock) => void) | undefined;
  onMoveToTomorrow: (block: PlanBlock) => void;
  onComplete: (block: PlanBlock) => void;
  onStartSession: (block: PlanBlock, mode: FocusMode, custom?: Partial<CustomFocusDurations>) => void;
};

/**
 * Seçili tarih geçmiş veya gelecek güne çevrilse bile Bugün'ün canlı odak / sıradaki plan durumunu
 * hesaplar; böylece alttaki kalıcı kontrol çubuğu tarih geçişlerinde kaybolmaz.
 */
export function useTodayLiveFocus(flow: DayFlowController): TodayLiveFocusController {
  const {
    isToday,
    todayKey,
    now,
    blocks: selectedBlocks,
    completedIds: selectedCompletedIds,
    coursesOverview,
    setEditor,
    showToast,
    complete: completeSelectedDayBlock,
    playCompletionFeedback,
  } = flow;

  const timer = useFocusTimer();
  const todayPlan = useDayPlan(todayKey);
  const todayActivities = useDayActivities(todayKey);
  const todayNowMinutes = logicalMinutesOfDay(now);

  const todayRawBlocks = isToday ? selectedBlocks : (todayPlan?.activities ?? []);
  const { blocks: todayCourseBlocks } = buildTodayCourseBlocks(coursesOverview.data, todayKey, todayNowMinutes);
  const todayAllBlocks = isToday ? flow.timelineBlocks : [...todayRawBlocks, ...todayCourseBlocks];

  const todayCompletedIds = isToday
    ? selectedCompletedIds
    : (() => {
        const feed = buildDayFeed(todayAllBlocks, todayActivities.data ?? [], todayNowMinutes);
        return new Set(
          [...feed.timeline, ...feed.anytime].flatMap(item =>
            item.kind === "plan" && isFeedPlanComplete(item) ? [item.block.id] : []
          )
        );
      })();

  const focusBlocks = todayAllBlocks.map(block => (todayCompletedIds.has(block.id) ? { ...block, done: true } : block));
  const { current, next, anytime } = getCurrentAndNextBlock(focusBlocks, todayNowMinutes);
  const endedFocus = getRecentlyEndedBlock(focusBlocks, todayNowMinutes, FINISHED_FOCUS_LINGER_MINUTES);

  const timerBlock =
    timer?.dateKey === todayKey
      ? todayAllBlocks.find(block => block.id === timer.blockId && !block.done && !todayCompletedIds.has(block.id))
      : undefined;
  const timerView = timerBlock ? getFocusTimerView(timerBlock, todayKey, timer, now.getTime()) : null;
  const runningFocus = timerBlock && timerView && !timerView.finished ? timerBlock : current;
  const finishedTimerBlock = timerBlock && timerView?.finished ? timerBlock : undefined;
  const focus = runningFocus ?? finishedTimerBlock ?? endedFocus;

  const finish = (block: PlanBlock, minutes: number) => {
    const rawBlock = todayRawBlocks.find(item => item.id === block.id) ?? block;
    if (rawBlock.link && !rawBlock.done && !todayCompletedIds.has(rawBlock.id)) {
      setEditor({
        mode: "edit",
        dateKey: todayKey,
        block: rawBlock,
        isCompleted: todayCompletedIds.has(rawBlock.id),
        initialTab: "log",
        focusMinutes: minutes,
      });
      return;
    }
    if (!rawBlock.done && !todayCompletedIds.has(rawBlock.id)) {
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

  const completeTodayOrSelected = (block: PlanBlock) => {
    if (isToday) {
      completeSelectedDayBlock(block);
      return;
    }
    const rawBlock = todayRawBlocks.find(item => item.id === block.id) ?? block;
    if (rawBlock.link) {
      setEditor({
        mode: "edit",
        dateKey: todayKey,
        block: rawBlock,
        isCompleted: todayCompletedIds.has(rawBlock.id),
        initialTab: "log",
      });
      return;
    }
    playCompletionFeedback();
    void planActions.setDone(todayKey, rawBlock.id, !rawBlock.done);
  };

  const endedPlan = createEndedPlanActions(todayKey, focus, timer, showToast);

  const startSession = (block: PlanBlock, mode: FocusMode, custom?: Partial<CustomFocusDurations>) => {
    const ownView = getFocusTimerView(block, todayKey, timer, Date.now());
    const accumulated = ownView?.mode ? focusedMinutes(ownView) * 60 : 0;
    focusTimerActions.startSession(todayKey, block.id, mode, accumulated, custom);
    showToast({
      id: `session-${block.id}-${mode}`,
      message: `“${block.title}” için odak seansı başlatıldı.`,
    });
  };

  return {
    todayKey,
    timer,
    focus,
    next,
    anytime,
    runningFocusId: runningFocus?.id,
    todayNowMinutes,
    hasDockContent: Boolean(focus || next || anytime),
    onPause: block => focusTimerActions.pause(todayKey, block.id),
    onResume: focusTimerActions.resume,
    onFinish: finish,
    onExtend: endedPlan.extend,
    onMoveToTomorrow: endedPlan.moveToTomorrow,
    onComplete: completeTodayOrSelected,
    onStartSession: startSession,
  };
}
