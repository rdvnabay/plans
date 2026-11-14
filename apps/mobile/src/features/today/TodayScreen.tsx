import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, RefreshControl, Text, View } from "react-native";
import {
  addDaysToKey,
  formatDuration,
  fromDateKey,
  getCurrentAndNextBlock,
  getFocusTimerView,
  getRecentlyEndedBlock,
  getWeekDateKeys,
  isDateKey,
  toDateKey,
  type PlanBlock,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast } from "@/components/ui/UndoToast";
import { useNotificationPreferences } from "@/features/notifications";
import { BlockEditorSheet, SyncIssueNotice, planActions, refreshPlansFromServer } from "@/features/plan";
import { useQuickAdd } from "@/features/quick-add";
import { DayFlowSection } from "@/features/today/DayFlowSection";
import { TodayDynamicIslandNowNextCard } from "@/features/today/TodayDynamicIslandNowNextCard";
import { WeekDateStrip } from "@/features/today/WeekDateStrip";
import { WeeklyReviewCard } from "@/features/today/WeeklyReviewCard";
import { createEndedPlanActions } from "@/features/today/endedPlanActions";
import { focusTimerActions, useFocusTimer } from "@/features/today/focusTimerStore";
import { useDayFlow } from "@/features/today/useDayFlow";
import { mobileTheme, themedStyles } from "@/theme";

const FINISHED_FOCUS_LINGER_MINUTES = 60;

function greetingFor(hour: number): string {
  if (hour < 5) return "İyi geceler";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  return "İyi akşamlar";
}

function headerTitleFor(dateKey: string, todayKey: string, hour: number): string {
  if (dateKey === todayKey) return greetingFor(hour);
  if (dateKey === addDaysToKey(todayKey, 1)) return "Yarın";
  if (dateKey === addDaysToKey(todayKey, -1)) return "Dün";
  return fromDateKey(dateKey).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

function flowSectionTitle(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return "Günün akışı";
  if (dateKey === addDaysToKey(todayKey, 1)) return "Yarının akışı";
  if (dateKey === addDaysToKey(todayKey, -1)) return "Dünün akışı";
  return `${fromDateKey(dateKey).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} akışı`;
}

export type TodayScreenProps = {
  requestedDateKey?: string;
};

export function TodayScreen({ requestedDateKey }: TodayScreenProps = {}) {
  const validRequested = isDateKey(requestedDateKey) ? requestedDateKey : undefined;
  const [picked, setPicked] = useState<{ forRequest: string | undefined; dateKey: string | undefined }>(() => ({
    forRequest: validRequested,
    dateKey: validRequested,
  }));
  const [calendarOpen, setCalendarOpen] = useState(false);

  const selectedDateKey = picked.forRequest === validRequested ? picked.dateKey : validRequested;

  const flow = useDayFlow(selectedDateKey);
  const {
    dateKey,
    todayKey,
    isToday,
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
  const notificationPreferences = useNotificationPreferences();
  const calendarWeek = getWeekDateKeys(toDateKey(now));
  const { openQuickAdd, setActiveDateKey } = useQuickAdd();

  useFocusEffect(
    useCallback(() => {
      setActiveDateKey(dateKey);
      return () => setActiveDateKey(null);
    }, [dateKey, setActiveDateKey])
  );

  const handleSelectDate = useCallback(
    (nextKey: string) => {
      setPicked({
        forRequest: validRequested,
        dateKey: nextKey === todayKey ? undefined : nextKey,
      });
    },
    [todayKey, validRequested]
  );

  // Kayıtla karşılanan plan odak kartında tamamlanmış sayılır.
  const focusBlocks = blocks.map(block => (completedIds.has(block.id) ? { ...block, done: true } : block));
  const { current, next, anytime } = getCurrentAndNextBlock(focusBlocks, nowMinutes);
  const endedFocus = getRecentlyEndedBlock(focusBlocks, nowMinutes, FINISHED_FOCUS_LINGER_MINUTES);
  const timerBlock =
    timer?.dateKey === todayKey
      ? blocks.find(block => block.id === timer.blockId && !block.done && !completedIds.has(block.id))
      : undefined;
  const timerView = timerBlock ? getFocusTimerView(timerBlock, todayKey, timer, now.getTime()) : null;
  const runningFocus = timerBlock && timerView && !timerView.finished ? timerBlock : current;
  const finishedTimerBlock = timerBlock && timerView?.finished ? timerBlock : undefined;
  const focus = runningFocus ?? finishedTimerBlock ?? endedFocus;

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

  const selectedDate = fromDateKey(dateKey);

  return (
    <View style={styles.container}>
      <Screen
        refreshControl={
          <RefreshControl
            refreshing={activities.isRefetching || coursesOverview.isRefetching}
            onRefresh={() => {
              refreshPlansFromServer();
              void Promise.all([activities.refetch(), coursesOverview.refetch()]);
            }}
            tintColor={mobileTheme.colors.primary}
          />
        }
      >
        <ScreenHeader
          eyebrow={selectedDate.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}
          title={headerTitleFor(dateKey, todayKey, now.getHours())}
          trailing={<IconButton icon="person-outline" label="Profil" onPress={() => router.push("/profile")} />}
        />

        <SyncIssueNotice />

        {isToday &&
        now.getDay() === 0 &&
        notificationPreferences.isSuccess &&
        notificationPreferences.data.weeklyReview.dismissedWeekStart !== calendarWeek[0] ? (
          <WeeklyReviewCard onPress={() => router.push("/weekly-review")} />
        ) : null}

        {isToday ? (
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
            onOpenPlan={() => setCalendarOpen(value => !value)}
            onPlanTomorrow={() => handleSelectDate(addDaysToKey(todayKey, 1))}
          />
        ) : null}

        <View style={styles.unifiedPlannerCard}>
          <WeekDateStrip
            embedded
            selectedDateKey={dateKey}
            todayKey={todayKey}
            calendarOpen={calendarOpen}
            onSelectDate={handleSelectDate}
            onToggleCalendar={() => setCalendarOpen(value => !value)}
          />

          {!isToday && timer?.dateKey === todayKey && timer.pausedAt === null ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bugün devam eden odak sayacına dön"
              onPress={() => handleSelectDate(todayKey)}
              style={({ pressed }) => [styles.timerNoticeBanner, pressed && styles.pressed]}
            >
              <View style={styles.timerNoticeDot} />
              <Text style={styles.timerNoticeText}>Bugün odak sayacı devam ediyor · Bugün&apos;e dön</Text>
              <Ionicons name="arrow-forward" size={14} color={mobileTheme.colors.primaryDeep} />
            </Pressable>
          ) : null}

          {activities.isError ? (
            <Pressable accessibilityRole="button" onPress={() => void activities.refetch()} style={styles.notice}>
              <Ionicons name="cloud-offline-outline" size={18} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.noticeText}>Kayıtlar alınamadı. Yenilemek için dokun.</Text>
            </Pressable>
          ) : null}

          <DayFlowSection
            embedded
            flow={flow}
            title={flowSectionTitle(dateKey, todayKey)}
            currentId={isToday ? runningFocus?.id : undefined}
          />
        </View>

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
  unifiedPlannerCard: {
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  notice: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  noticeText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  timerNoticeBanner: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  timerNoticeDot: {
    width: 8,
    height: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  timerNoticeText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.primaryDeep,
    flex: 1,
  },
  pressed: {
    opacity: 0.72,
  },
  bottomSpacer: {
    height: 72,
  },
}));
