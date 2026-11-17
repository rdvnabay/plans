import { useCallback, useEffect, useRef, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { addDaysToKey, fromDateKey, getWeekDateKeys, isDateKey, toDateKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast } from "@/components/ui/UndoToast";
import { useNotificationPreferences } from "@/features/notifications";
import { BlockEditorSheet, SyncIssueNotice, refreshPlansFromServer } from "@/features/plan";
import { useQuickAdd } from "@/features/quick-add";
import { TodayMetroRouteSection } from "@/features/today/TodayMetroRouteSection";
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

  const scrollViewRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const [plannerCardY, setPlannerCardY] = useState(0);
  const [timelineAnchorY, setTimelineAnchorY] = useState<number | null>(null);
  const [showJumpToNow, setShowJumpToNow] = useState(false);
  const hasAutoScrolledRef = useRef(false);
  const hasUserDraggedRef = useRef(false);

  const selectedDateKey = picked.forRequest === validRequested ? picked.dateKey : validRequested;

  const flow = useDayFlow(selectedDateKey);
  const {
    dateKey,
    todayKey,
    isToday,
    isPast,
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
      hasAutoScrolledRef.current = false;
      hasUserDraggedRef.current = false;
      setTimelineAnchorY(null);
      setShowJumpToNow(false);
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
      setPicked({
        forRequest: validRequested,
        dateKey: nextKey === todayKey ? undefined : nextKey,
      });
    },
    [todayKey, validRequested]
  );

  // Bugün görünümünde açılışta şimdiye odaklanma (üstte önceki kartın kenarı görünecek 80px pay)
  useEffect(() => {
    if (isToday && timelineAnchorY !== null && !hasAutoScrolledRef.current) {
      const targetY = Math.max(0, plannerCardY + timelineAnchorY - 80);
      const timer = setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: targetY, animated: false });
        hasAutoScrolledRef.current = true;
        setShowJumpToNow(false);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isToday, plannerCardY, timelineAnchorY]);

  const handleScrollBeginDrag = useCallback(() => {
    hasUserDraggedRef.current = true;
  }, []);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!isToday || timelineAnchorY === null || !hasUserDraggedRef.current) {
        if (showJumpToNow) setShowJumpToNow(false);
        return;
      }
      const currentY = event.nativeEvent.contentOffset.y;
      const targetY = Math.max(0, plannerCardY + timelineAnchorY - 80);
      const isFar = Math.abs(currentY - targetY) > 280;
      setShowJumpToNow(isFar);
    },
    [isToday, plannerCardY, showJumpToNow, timelineAnchorY]
  );

  const handleJumpToNow = useCallback(() => {
    if (timelineAnchorY === null) return;
    const targetY = Math.max(0, plannerCardY + timelineAnchorY - 80);
    scrollViewRef.current?.scrollTo({ y: targetY, animated: true });
    setShowJumpToNow(false);
  }, [plannerCardY, timelineAnchorY]);

  const sessionBlock =
    sessionBlockId === null
      ? null
      : ([live.focus, live.next, live.anytime, ...blocks].find(item => item?.id === sessionBlockId) ?? null);

  const selectedDate = fromDateKey(dateKey);

  return (
    <View style={styles.container}>
      <Screen
        scrollViewRef={scrollViewRef}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        scrollEventThrottle={16}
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

        <View style={styles.unifiedPlannerCard} onLayout={e => setPlannerCardY(e.nativeEvent.layout.y)}>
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

          <TodayMetroRouteSection
            key={`metro-route-${dateKey}`}
            flow={flow}
            liveFocus={isToday ? live : undefined}
            title={flowSectionTitle(dateKey, todayKey)}
            onOpenSession={block => setSessionBlockId(block.id)}
            onNowAnchorYChange={setTimelineAnchorY}
          />
        </View>

        <BlockEditorSheet
          target={editor}
          onClose={() => setEditor(null)}
          onMoveToTomorrow={moveToTomorrow}
          onCompletionFeedback={playCompletionFeedback}
          onLogged={handleEditorLogged}
        />

        <TodaySessionSheet block={isPast ? null : sessionBlock} live={live} onClose={() => setSessionBlockId(null)} />

        <UndoToast toast={toast} onDismiss={dismissToast} />
        {/* Alt çubuk ve FAB için kaydırma payı */}
        <View style={live.hasDockContent ? styles.bottomSpacerWithDock : styles.bottomSpacer} />
      </Screen>

      {/* Uzaklaşıldığında beliren Şimdiye Dön butonu */}
      {showJumpToNow && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Şu anki zamana geri dön"
          onPress={handleJumpToNow}
          style={({ pressed }) => [
            styles.jumpToNowButton,
            {
              bottom:
                (live.hasDockContent
                  ? mobileTheme.touchTarget.min + mobileTheme.spacing.xl + mobileTheme.spacing.sm
                  : mobileTheme.spacing.md + mobileTheme.spacing.xs) + 60,
            },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="time" size={16} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.jumpToNowText}>Şimdiye dön</Text>
        </Pressable>
      )}

      {/* Başparmak hizasında yüzen hızlı ekle (FAB) butonu */}
      <FloatingActionButton
        label={isPast ? "Kayıt ekle" : "Hızlı ekle"}
        hint={
          isPast ? "Seçili geçmiş güne yaptığın bir işi kaydeder" : "Yaptığın bir işi kaydeder ya da bugüne plan ekler"
        }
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
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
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
  jumpToNowButton: {
    position: "absolute",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primaryDeep,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.full,
    minHeight: mobileTheme.touchTarget.min,
    ...mobileTheme.shadow.raised,
    elevation: 6,
    zIndex: 50,
  },
  jumpToNowText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.onPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
}));
