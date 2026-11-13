import { useState } from "react";
import { View } from "react-native";
import {
  addDaysToKey,
  buildDayFeed,
  createEmptyDayPlan,
  instantOnLogicalDay,
  logicalDayKey,
  logicalMinutesOfDay,
  parseClock,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { useDayActivities } from "@/features/activity";
import { buildTodayCourseBlocks, useCoursesOverview } from "@/features/courses";
import { planActions, useDayPlan } from "@/features/plan";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { CarryoverActionCard } from "./CarryoverActionCard";
import { DailyHeroCard } from "./DailyHeroCard";
import { DailyHighlightsCard } from "./DailyHighlightsCard";
import { DailyRhythmCard } from "./DailyRhythmCard";
import { DailySummaryHeader } from "./DailySummaryHeader";
import { EveningReflectionCard } from "./EveningReflectionCard";
import { buildDailySummaryViewModel } from "./dailySummaryBuilder";

/**
 * Günün Özeti (Daily Summary):
 * Kullanıcının gün içindeki başarılarını, odak sürelerini ve gelişim alanlarını kutlayan,
 * dinlenme ritmini sade biçimde özetleyen ve günü 30 saniyede kapatmasını sağlayan merkez.
 */
export function Test2Screen() {
  const now = useNow();
  const todayKey = logicalDayKey(now);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [carriedByKey, setCarriedByKey] = useState<Record<string, string[]>>({});
  const [moodByKey, setMoodByKey] = useState<Record<string, number>>({});
  const [noteByKey, setNoteByKey] = useState<Record<string, string>>({});
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const plan = useDayPlan(selectedDateKey) ?? createEmptyDayPlan();
  const activities = useDayActivities(selectedDateKey);
  const coursesOverview = useCoursesOverview();
  const nowMinutes = logicalMinutesOfDay(now);

  const { blocks: courseBlocks } = buildTodayCourseBlocks(coursesOverview.data, selectedDateKey, nowMinutes);
  const timelineBlocks = [...plan.activities, ...courseBlocks];
  const feed = buildDayFeed(timelineBlocks, activities.data ?? [], nowMinutes);

  const summary = buildDailySummaryViewModel({
    dateKey: selectedDateKey,
    plan,
    activities: activities.data ?? [],
    feed,
  });

  const carriedIds = carriedByKey[selectedDateKey] ?? [];
  const activeMood = moodByKey[selectedDateKey] ?? summary.mood;
  const activeNote = noteByKey[selectedDateKey] ?? summary.note;

  const handleCarryOverAll = () => {
    const remainingIds = summary.unfinishedPlans
      .filter(p => !carriedIds.includes(p.id))
      .map(p => p.id);
    if (remainingIds.length === 0) return;

    setCarriedByKey(prev => ({ ...prev, [selectedDateKey]: [...carriedIds, ...remainingIds] }));
    void planActions.moveBlocks(selectedDateKey, addDaysToKey(selectedDateKey, 1), remainingIds);
    setSavedFeedback(`${remainingIds.length} plan yarına devredildi.`);
  };

  const handleSaveSummary = () => {
    const bedMins = parseClock(summary.sleep.actualBedtime) ?? 23 * 60;
    const closedAt = instantOnLogicalDay(selectedDateKey, bedMins).toISOString();

    void planActions.setRituals(selectedDateKey, {
      closedAt,
      ...(activeMood ? { mood: activeMood } : {}),
      ...(activeNote.trim() ? { note: activeNote.trim() } : {}),
    });
    setSavedFeedback("Günün özeti kaydedildi. İyi dinlenmeler! 🌙");
  };

  return (
    <Screen>
      <View style={styles.stack}>
        <DailySummaryHeader
          todayKey={todayKey}
          selectedDateKey={selectedDateKey}
          onSelectDateKey={dateKey => {
            setSelectedDateKey(dateKey);
            setSavedFeedback(null);
          }}
        />

        <DailyHeroCard summary={summary} />

        <DailyHighlightsCard
          highlights={summary.highlights}
          totalFocusMinutes={summary.totalFocusMinutes}
        />

        <DailyRhythmCard sleep={summary.sleep} />

        <CarryoverActionCard
          unfinishedPlans={summary.unfinishedPlans}
          allPlansCount={summary.totalPlansCount}
          completedPlansCount={summary.completedPlansCount}
          carriedIds={carriedIds}
          onCarryOverAll={handleCarryOverAll}
        />

        <EveningReflectionCard
          mood={activeMood}
          onSelectMood={val => {
            setMoodByKey(prev => ({ ...prev, [selectedDateKey]: val }));
            setSavedFeedback(null);
          }}
          note={activeNote}
          onChangeNote={text => {
            setNoteByKey(prev => ({ ...prev, [selectedDateKey]: text }));
            setSavedFeedback(null);
          }}
          dayClosed={summary.dayClosed}
          savedFeedback={savedFeedback}
          onSaveSummary={handleSaveSummary}
        />
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  stack: {
    gap: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.xl,
  },
}));
