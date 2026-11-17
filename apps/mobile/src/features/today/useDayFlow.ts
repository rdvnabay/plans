import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import type { PrayerTrackingDayDto } from "@personalhub/api-client";
import {
  buildDayFeed,
  buildTodayPrayerBlocks,
  fromDateKey,
  isFeedPlanComplete,
  logicalDayKey,
  logicalMinutesOfDay,
  parseClock,
  summarizeDayActivities,
  type DayActivity,
  type DayActivitySummary,
  type DayFeed,
  type PlanBlock,
  type PrayerTestScheduleSettings,
  type TodayPrayerBlockMeta,
} from "@personalhub/shared";
import type { UndoToastState } from "@/components/ui/UndoToast";
import { useActivityActions, useDayActivities } from "@/features/activity";
import { buildTodayCourseBlocks, useCoursesOverview, type TodayCourseBreakMeta } from "@/features/courses";
import { emptyPrayerDay, usePrayerMonth, usePrayerTestSchedule, useSavePrayerDay } from "@/features/islam";
import { planActions, useDayPlan, usePlanCompletionFeedback, type BlockEditorTarget } from "@/features/plan";
import { useQuickAdd } from "@/features/quick-add";
import { createTimelinePlanActions } from "@/features/today/endedPlanActions";
import { focusTimerActions, useFocusTimer } from "@/features/today/focusTimerStore";
import { useNow } from "@/hooks/useNow";
import { useMobilePreferences } from "@/state/MobilePreferences";

/**
 * Gün akışının görünümü: "Akış" planları ve kayıtları saat sırasıyla, "Alanlara göre" kayıtları alan alan
 * (spor branşa göre gruplanmış) gösterir.
 */
export type DayView = "feed" | "modules";

const MINUTES_PER_DAY = 24 * 60;
const FUTURE_NOW_MINUTES = -1;
/** Kayıt silme bildiriminin kimlik öneki; bu bildirim açıkken silme "Geri al" için bekletilir. */
const DELETE_TOAST_PREFIX = "activity-delete-";
const noop = () => undefined;

function getDayTimingFlags(dateKey: string, todayKey: string, now: Date) {
  const isToday = dateKey === todayKey;
  const isPast = dateKey < todayKey;
  const isFuture = dateKey > todayKey;
  const nowMinutes = isToday ? logicalMinutesOfDay(now) : isPast ? MINUTES_PER_DAY : FUTURE_NOW_MINUTES;
  return { isToday, isPast, isFuture, nowMinutes };
}

function computeDayFlowState(
  blocks: PlanBlock[],
  activities: readonly DayActivity[],
  coursesData: ReturnType<typeof useCoursesOverview>["data"],
  prayerSchedule: PrayerTestScheduleSettings | undefined,
  prayerDayRecord: PrayerTrackingDayDto | undefined,
  activeDateKey: string,
  nowMinutes: number
) {
  const { blocks: courseBlocks, courseMetaByBlockId } = buildTodayCourseBlocks(coursesData, activeDateKey, nowMinutes);
  const { blocks: prayerBlocks, prayerMetaByBlockId } = prayerSchedule
    ? buildTodayPrayerBlocks(prayerSchedule, activeDateKey, {
        fardDoneByField: prayerDayRecord,
        existingBlocks: blocks,
      })
    : { blocks: [], prayerMetaByBlockId: new Map<string, TodayPrayerBlockMeta>() };
  const timelineBlocks = [...blocks, ...courseBlocks, ...prayerBlocks];
  const feed = buildDayFeed(timelineBlocks, activities, nowMinutes);
  const feedItems = [...feed.timeline, ...feed.anytime];
  const fulfilledIds = new Set(
    feedItems.flatMap(item => (item.kind === "plan" && item.status === "fulfilled" ? [item.block.id] : []))
  );
  const completedIds = new Set(
    feedItems.flatMap(item => (item.kind === "plan" && isFeedPlanComplete(item) ? [item.block.id] : []))
  );
  const modulePlanBlocks = timelineBlocks.map(block => (completedIds.has(block.id) ? { ...block, done: true } : block));
  const hasEntries = timelineBlocks.length > 0 || activities.length > 0;
  const daySummary = summarizeDayActivities(activities);

  return {
    blocks,
    timelineBlocks,
    modulePlanBlocks,
    courseMetaByBlockId,
    prayerMetaByBlockId,
    feed,
    fulfilledIds,
    completedIds,
    hasEntries,
    daySummary,
  };
}

export type OpenSlotOptions = {
  startMinutes?: number;
  durationMinutes?: number;
};

export type DayFlowController = {
  dateKey: string;
  todayKey: string;
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
  now: Date;
  nowMinutes: number;
  wakeMinutes: number;
  planLoaded: boolean;
  blocks: PlanBlock[];
  timelineBlocks: PlanBlock[];
  modulePlanBlocks: PlanBlock[];
  courseMetaByBlockId: ReadonlyMap<string, TodayCourseBreakMeta>;
  prayerMetaByBlockId: ReadonlyMap<string, TodayPrayerBlockMeta>;
  feed: DayFeed;
  fulfilledIds: ReadonlySet<string>;
  completedIds: ReadonlySet<string>;
  hasEntries: boolean;
  daySummary: DayActivitySummary;
  activitiesQuery: ReturnType<typeof useDayActivities>;
  coursesOverview: ReturnType<typeof useCoursesOverview>;
  prayerMonthQuery: ReturnType<typeof usePrayerMonth>;
  view: DayView;
  setView: (view: DayView) => void;
  editor: BlockEditorTarget | null;
  setEditor: (target: BlockEditorTarget | null) => void;
  toast: UndoToastState;
  showToast: (toast: UndoToastState) => void;
  dismissToast: () => void;
  complete: (block: PlanBlock) => void;
  openBlock: (block: PlanBlock) => void;
  deleteActivity: (item: DayActivity) => void;
  openPlanForDate: (slot?: OpenSlotOptions) => void;
  moveToTomorrow: (block: PlanBlock) => void;
  handleEditorLogged: (message: string) => void;
  playCompletionFeedback: () => void;
};

/**
 * Seçili günün (`dateKey`) akış verilerini, tamamlama/silme/düzenleme aksiyonlarını ve geri al bildirimini yönetir.
 * Bugün ve Takvim ekranları aynı gün akışı davranışını bu hook üzerinden paylaşır.
 */
export function useDayFlow(dateKey?: string): DayFlowController {
  const playCompletionFeedback = usePlanCompletionFeedback();
  const { enabledModules } = useMobilePreferences();
  const isIslamEnabled = enabledModules.has("islam");
  const now = useNow();
  // Gece yarısından (00:00) itibaren yeni takvim gününe geçilir.
  const todayKey = logicalDayKey(now);
  const activeDateKey = dateKey ?? todayKey;
  const { isToday, isPast, isFuture, nowMinutes } = getDayTimingFlags(activeDateKey, todayKey, now);

  const plan = useDayPlan(activeDateKey);
  const coursesOverview = useCoursesOverview();
  const activitiesQuery = useDayActivities(activeDateKey);
  const prayerSchedule = usePrayerTestSchedule();
  const activeMonthDate = fromDateKey(activeDateKey);
  const prayerMonthQuery = usePrayerMonth(activeMonthDate, { enabled: isIslamEnabled });
  const savePrayer = useSavePrayerDay(activeMonthDate);
  const prayerDayRecord = isIslamEnabled
    ? prayerMonthQuery.data?.find(item => item.date.slice(0, 10) === activeDateKey)
    : undefined;
  const timer = useFocusTimer();
  const { openQuickAdd } = useQuickAdd();

  const [view, setView] = useState<DayView>("feed");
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

  // Bildirim kapanınca (geri alınmadıysa) bekleyen silme sunucuya gider. Sabit referans, bildirimin
  // süresinin her yeniden çizimde sıfırlanmasını önler.
  const dismissToast = useCallback(() => {
    commitRemoval();
    setToast(null);
  }, [commitRemoval, setToast]);

  // Başka bir bildirim silme bildiriminin yerini alınca onun "Geri al"ı kaybolur; bekleyen silme o anda gönderilir,
  // yeni bildirim kapanana kadar askıda kalmaz. Bekleyen silme yoksa `commitRemoval` bir şey yapmaz.
  const showsDeleteToast = toast?.id.startsWith(DELETE_TOAST_PREFIX) ?? false;
  useEffect(() => {
    if (!showsDeleteToast) commitRemoval();
  }, [showsDeleteToast, commitRemoval]);

  const {
    blocks,
    timelineBlocks,
    modulePlanBlocks,
    courseMetaByBlockId,
    prayerMetaByBlockId,
    feed,
    fulfilledIds,
    completedIds,
    hasEntries,
    daySummary,
  } = computeDayFlowState(
    plan?.activities ?? [],
    activitiesQuery.data ?? [],
    coursesOverview.data,
    isIslamEnabled ? prayerSchedule : undefined,
    prayerDayRecord,
    activeDateKey,
    nowMinutes
  );

  // Yuvarlak butona basıldığında tüm planlar (alana bağlı olanlar dahil) tek dokunuşla tamamlanır/geri alınır.
  const complete = (block: PlanBlock) => {
    const prayerMeta = prayerMetaByBlockId.get(block.id);
    if (prayerMeta) {
      if (isFuture) {
        showToast({
          id: `prayer-future-${block.id}`,
          message: "Gelecek günün namazı vakti gelince işaretlenebilir.",
        });
        return;
      }
      // Günün kaydı yüklenmeden gönderilirse sunucudaki diğer vakit/sünnet işaretleri ezilir.
      if (prayerMonthQuery.data === undefined) {
        if (prayerMonthQuery.isError) void prayerMonthQuery.refetch();
        showToast({
          id: `prayer-loading-${block.id}`,
          message: prayerMonthQuery.isError
            ? "Namaz kayıtları alınamadı. Yeniden deneniyor."
            : "Namaz kayıtları yükleniyor, birazdan tekrar dene.",
        });
        return;
      }
      const nextDone = !prayerDayRecord?.[prayerMeta.fardField];
      if (nextDone) playCompletionFeedback();
      savePrayer.mutate(
        {
          ...(prayerDayRecord ?? emptyPrayerDay(activeDateKey)),
          date: activeDateKey,
          [prayerMeta.fardField]: nextDone,
        },
        {
          onError: () =>
            showToast({
              id: `prayer-error-${Date.now()}`,
              message: "Namaz durumu kaydedilemedi. Bağlantını kontrol edip yeniden dene.",
            }),
        }
      );
      return;
    }

    const rawBlock = blocks.find(item => item.id === block.id) ?? block;
    const isFulfilled = fulfilledIds.has(rawBlock.id);
    if (rawBlock.done) {
      void planActions.setDone(activeDateKey, rawBlock.id, false);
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
    void planActions.setDone(activeDateKey, rawBlock.id, true);
  };

  const openBlock = (block: PlanBlock) => {
    if (courseMetaByBlockId.has(block.id)) {
      router.push("/courses");
      return;
    }
    if (prayerMetaByBlockId.has(block.id)) {
      router.push("/islam");
      return;
    }
    const rawBlock = blocks.find(item => item.id === block.id) ?? block;
    setEditor({
      mode: "edit",
      dateKey: activeDateKey,
      block: rawBlock,
      isCompleted: completedIds.has(rawBlock.id),
    });
  };

  // Satırdaki onaylı silme: "Geri al" bildirimi süresince silme bekler.
  const deleteActivity = (item: DayActivity) => {
    setToast({
      id: `${DELETE_TOAST_PREFIX}${item.module}-${item.id}`,
      message: `“${item.title}” silindi.`,
      onUndo: activityActions.scheduleRemoval(item),
    });
  };

  const openPlanForDate = (slot?: OpenSlotOptions) => {
    openQuickAdd({
      mode: isPast ? "log" : "plan",
      dateKey: activeDateKey,
      ...(slot?.startMinutes !== undefined ? { initialStartMinutes: slot.startMinutes } : {}),
      ...(slot?.durationMinutes !== undefined ? { initialDurationMinutes: slot.durationMinutes } : {}),
    });
  };

  const timelineActions = createTimelinePlanActions(activeDateKey, showToast);

  const handleEditorLogged = (message: string) => {
    if (timer && editor?.mode === "edit" && editor.block.id === timer.blockId) {
      focusTimerActions.clear();
    }
    showToast({ id: `plan-log-${Date.now()}`, message });
  };

  const wakeMinutes = parseClock(plan?.wake) ?? 7 * 60;

  return {
    dateKey: activeDateKey,
    todayKey,
    isToday,
    isPast,
    isFuture,
    now,
    nowMinutes,
    wakeMinutes,
    planLoaded: Boolean(plan),
    blocks,
    timelineBlocks,
    modulePlanBlocks,
    courseMetaByBlockId,
    prayerMetaByBlockId,
    feed,
    fulfilledIds,
    completedIds,
    hasEntries,
    daySummary,
    activitiesQuery,
    coursesOverview,
    prayerMonthQuery,
    view,
    setView,
    editor,
    setEditor,
    toast,
    showToast,
    dismissToast,
    complete,
    openBlock,
    deleteActivity,
    openPlanForDate,
    moveToTomorrow: timelineActions.moveToTomorrow,
    handleEditorLogged,
    playCompletionFeedback,
  };
}

/**
 * Komşu gün panelleri için (önceki / sonraki gün) salt okunur akış önizlemesi üretir ve
 * ilgili günün plan/aktivite verilerini önbellekte önceden ısıtır.
 */
export function useDayFlowPreview(
  dateKey: string,
  todayKey: string,
  now: Date,
  view: DayView,
  coursesOverview: ReturnType<typeof useCoursesOverview>
): DayFlowController {
  const { enabledModules } = useMobilePreferences();
  const isIslamEnabled = enabledModules.has("islam");
  const { isToday, isPast, isFuture, nowMinutes } = getDayTimingFlags(dateKey, todayKey, now);
  const plan = useDayPlan(dateKey);
  const activitiesQuery = useDayActivities(dateKey);
  const prayerSchedule = usePrayerTestSchedule();
  const prayerMonthQuery = usePrayerMonth(fromDateKey(dateKey), { enabled: isIslamEnabled });
  const prayerDayRecord = isIslamEnabled
    ? prayerMonthQuery.data?.find(item => item.date.slice(0, 10) === dateKey)
    : undefined;

  const computed = computeDayFlowState(
    plan?.activities ?? [],
    activitiesQuery.data ?? [],
    coursesOverview.data,
    isIslamEnabled ? prayerSchedule : undefined,
    prayerDayRecord,
    dateKey,
    nowMinutes
  );

  const wakeMinutes = parseClock(plan?.wake) ?? 7 * 60;

  return {
    dateKey,
    todayKey,
    isToday,
    isPast,
    isFuture,
    now,
    nowMinutes,
    wakeMinutes,
    planLoaded: Boolean(plan),
    ...computed,
    activitiesQuery,
    coursesOverview,
    prayerMonthQuery,
    view,
    setView: noop,
    editor: null,
    setEditor: noop,
    toast: null,
    showToast: noop,
    dismissToast: noop,
    complete: noop,
    openBlock: noop,
    deleteActivity: noop,
    openPlanForDate: noop,
    moveToTomorrow: noop,
    handleEditorLogged: noop,
    playCompletionFeedback: noop,
  };
}
