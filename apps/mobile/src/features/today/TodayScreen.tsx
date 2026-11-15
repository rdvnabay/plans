import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, RefreshControl, Text, View } from "react-native";
import { addDaysToKey, fromDateKey, getWeekDateKeys, isDateKey, toDateKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast } from "@/components/ui/UndoToast";
import { useNotificationPreferences } from "@/features/notifications";
import { BlockEditorSheet, SyncIssueNotice, refreshPlansFromServer } from "@/features/plan";
import { useQuickAdd } from "@/features/quick-add";
import { DayFlowSection } from "@/features/today/DayFlowSection";
import { TodayDockedSessionBar } from "@/features/today/TodayDockedSessionBar";
import { TodaySessionSheet } from "@/features/today/TodaySessionSheet";
import { WeekDateStrip } from "@/features/today/WeekDateStrip";
import { WeeklyReviewCard } from "@/features/today/WeeklyReviewCard";
import { useDayFlow } from "@/features/today/useDayFlow";
import { useTodayLiveFocus } from "@/features/today/useTodayLiveFocus";
import { mobileTheme, themedStyles } from "@/theme";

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
  const [sessionBlockId, setSessionBlockId] = useState<string | null>(null);

  const selectedDateKey = picked.forRequest === validRequested ? picked.dateKey : validRequested;

  const flow = useDayFlow(selectedDateKey);
  const {
    dateKey,
    todayKey,
    isToday,
    now,
    blocks,
    activitiesQuery: activities,
    coursesOverview,
    editor,
    setEditor,
    toast,
    dismissToast,
    moveToTomorrow,
    handleEditorLogged,
    playCompletionFeedback,
  } = flow;

  const live = useTodayLiveFocus(flow);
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

  const sessionBlock =
    sessionBlockId === null
      ? null
      : ([live.focus, live.next, live.anytime, ...blocks].find(item => item?.id === sessionBlockId) ?? null);

  const selectedDate = fromDateKey(dateKey);

  return (
    <View style={styles.container}>
      <Screen
        horizontalPadding={0}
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
        <View style={styles.topInset}>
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
        </View>

        <View style={styles.unifiedPlannerCard}>
          <WeekDateStrip
            embedded
            selectedDateKey={dateKey}
            todayKey={todayKey}
            calendarOpen={calendarOpen}
            onSelectDate={handleSelectDate}
            onToggleCalendar={() => setCalendarOpen(value => !value)}
          />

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
            currentId={isToday ? live.runningFocusId : undefined}
            liveFocus={isToday ? live : undefined}
            onOpenSession={block => setSessionBlockId(block.id)}
          />
        </View>

        <BlockEditorSheet
          target={editor}
          onClose={() => setEditor(null)}
          onMoveToTomorrow={moveToTomorrow}
          onCompletionFeedback={playCompletionFeedback}
          onLogged={handleEditorLogged}
        />

        <TodaySessionSheet
          block={sessionBlock}
          live={live}
          toast={toast}
          onDismissToast={dismissToast}
          onClose={() => setSessionBlockId(null)}
          onEditBlock={block => {
            setSessionBlockId(null);
            flow.openBlock(block);
          }}
        />

        <UndoToast toast={toast} onDismiss={dismissToast} />
        {/* Alt çubuk ve FAB için kaydırma payı */}
        <View style={live.hasDockContent ? styles.bottomSpacerWithDock : styles.bottomSpacer} />
      </Screen>

      {/* Başparmak hizasında yüzen hızlı ekle (FAB) butonu */}
      <FloatingActionButton
        label="Hızlı ekle"
        hint="Yaptığın bir işi kaydeder ya da bugüne plan ekler"
        onPress={() => openQuickAdd()}
        bottomOffset={
          live.hasDockContent
            ? mobileTheme.touchTarget.min + mobileTheme.spacing.xl + mobileTheme.spacing.sm
            : mobileTheme.spacing.md + mobileTheme.spacing.xs
        }
      />

      {/* Alt menüye boşluksuz yapışık Spotify tarzı canlı süreç ve sıradaki plan çubuğu */}
      <TodayDockedSessionBar live={live} onOpenSheet={block => setSessionBlockId(block.id)} />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flex: 1,
    position: "relative",
  },
  topInset: {
    paddingHorizontal: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.md,
  },
  unifiedPlannerCard: {
    backgroundColor: mobileTheme.colors.background,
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
  bottomSpacer: {
    height: 72,
  },
  bottomSpacerWithDock: {
    height: mobileTheme.touchTarget.min * 3,
  },
}));
