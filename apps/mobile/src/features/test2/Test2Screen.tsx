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
import { DailySummaryHeader } from "./DailySummaryHeader";
import { EveningReflectionCard } from "./EveningReflectionCard";
import { PlanExecutionCard } from "./PlanExecutionCard";
import { SleepRhythmCard } from "./SleepRhythmCard";
import { TimeAllocationCard } from "./TimeAllocationCard";
import { buildDailySummaryViewModel, shiftClock } from "./dailySummaryBuilder";
import type { SummaryScenarioId } from "./types";

/**
 * Günün Özeti (Daily Summary):
 * Uyku süresi ve biyoritim, 24 saatlik zaman dağılımı, gelişim alanlarına ayrılan süreler,
 * plan tutarlılığı / yarına devir ve gün sonu zihinsel kapanış ritüeli merkezi.
 */
export function Test2Screen() {
  const now = useNow();
  const todayKey = logicalDayKey(now);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [scenarioId, setScenarioId] = useState<SummaryScenarioId>("productive-exam");
  const [bedtimeOverrides, setBedtimeOverrides] = useState<Record<string, string>>({});
  const [wakeOverrides, setWakeOverrides] = useState<Record<string, string>>({});
  const [carriedByKey, setCarriedByKey] = useState<Record<string, string[]>>({});
  const [moodByKey, setMoodByKey] = useState<Record<string, number>>({});
  const [tagsByKey, setTagsByKey] = useState<Record<string, string[]>>({});
  const [noteByKey, setNoteByKey] = useState<Record<string, string>>({});
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const plan = useDayPlan(selectedDateKey) ?? createEmptyDayPlan();
  const activities = useDayActivities(selectedDateKey);
  const coursesOverview = useCoursesOverview();
  const nowMinutes = logicalMinutesOfDay(now);

  const { blocks: courseBlocks } = buildTodayCourseBlocks(coursesOverview.data, selectedDateKey, nowMinutes);
  const timelineBlocks = [...plan.activities, ...courseBlocks];
  const feed = buildDayFeed(timelineBlocks, activities.data ?? [], nowMinutes);

  const stateScopeKey = `${selectedDateKey}:${scenarioId}`;
  const summary = buildDailySummaryViewModel({
    dateKey: selectedDateKey,
    scenarioId,
    plan,
    activities: activities.data ?? [],
    feed,
    bedtimeOverride: bedtimeOverrides[stateScopeKey],
    wakeOverride: wakeOverrides[stateScopeKey],
  });

  const carriedIds = carriedByKey[stateScopeKey] ?? [];
  const activeMood = moodByKey[stateScopeKey] ?? summary.mood;
  const activeTags = tagsByKey[stateScopeKey] ?? summary.reflectionTags;
  const activeNote = noteByKey[stateScopeKey] ?? summary.note;

  const handleShiftBedtime = (deltaMinutes: number) => {
    const nextClock = shiftClock(summary.sleep.actualBedtime, deltaMinutes);
    setBedtimeOverrides(prev => ({ ...prev, [stateScopeKey]: nextClock }));
    setSavedFeedback(null);
  };

  const handleShiftWake = (deltaMinutes: number) => {
    const nextClock = shiftClock(summary.sleep.actualWake, deltaMinutes);
    setWakeOverrides(prev => ({ ...prev, [stateScopeKey]: nextClock }));
    setSavedFeedback(null);
  };

  const handleCarryOverPlan = (planId: string) => {
    if (carriedIds.includes(planId)) return;
    setCarriedByKey(prev => ({ ...prev, [stateScopeKey]: [...carriedIds, planId] }));
    if (scenarioId === "live") {
      void planActions.moveBlocks(selectedDateKey, addDaysToKey(selectedDateKey, 1), [planId]);
    }
    setSavedFeedback("Plan bloğu yarına devredildi.");
  };

  const handleCarryOverAll = () => {
    const remainingIds = summary.plans
      .filter(p => p.status !== "completed" && !carriedIds.includes(p.id))
      .map(p => p.id);
    if (remainingIds.length === 0) return;
    setCarriedByKey(prev => ({ ...prev, [stateScopeKey]: [...carriedIds, ...remainingIds] }));
    if (scenarioId === "live") {
      void planActions.moveBlocks(selectedDateKey, addDaysToKey(selectedDateKey, 1), remainingIds);
    }
    setSavedFeedback(`${remainingIds.length} plan bloğu yarına taşındı.`);
  };

  const handleToggleTag = (tag: string) => {
    const next = activeTags.includes(tag) ? activeTags.filter(item => item !== tag) : [...activeTags, tag];
    setTagsByKey(prev => ({ ...prev, [stateScopeKey]: next }));
    setSavedFeedback(null);
  };

  const handleSaveSummary = () => {
    const wakeMins = parseClock(summary.sleep.actualWake) ?? 7 * 60;
    const bedMins = parseClock(summary.sleep.actualBedtime) ?? 23 * 60;
    const startedAt = instantOnLogicalDay(selectedDateKey, wakeMins).toISOString();
    const closedAt = instantOnLogicalDay(selectedDateKey, bedMins).toISOString();
    const tagPrefix = activeTags.length > 0 ? `[${activeTags.join(", ")}] ` : "";
    const combinedNote = `${tagPrefix}${activeNote.trim()}`.trim().slice(0, 500);

    if (scenarioId === "live") {
      void planActions.setRituals(selectedDateKey, {
        ...(Date.parse(startedAt) <= Date.parse(closedAt) ? { startedAt } : {}),
        closedAt,
        ...(activeMood ? { mood: activeMood } : {}),
        ...(combinedNote ? { note: combinedNote } : {}),
      });
    }
    setSavedFeedback("Gün özeti, uyku ritmi ve kapanış notu kaydedildi.");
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
          scenarioId={scenarioId}
          onSelectScenario={id => {
            setScenarioId(id);
            setSavedFeedback(null);
          }}
          summary={summary}
        />

        <SleepRhythmCard sleep={summary.sleep} onShiftBedtime={handleShiftBedtime} onShiftWake={handleShiftWake} />

        <TimeAllocationCard
          macroBuckets={summary.macroBuckets}
          byModule={summary.byModule}
          totalFocusMinutes={summary.totalFocusMinutes}
          plannedTotalMinutes={summary.plannedTotalMinutes}
          calibrationNote={summary.calibrationNote}
        />

        <PlanExecutionCard
          plans={summary.plans}
          completedPlansCount={summary.completedPlansCount}
          totalFocusMinutes={summary.totalFocusMinutes}
          extraActivitiesCount={summary.extraActivitiesCount}
          carriedIds={carriedIds}
          onCarryOverPlan={handleCarryOverPlan}
          onCarryOverAll={handleCarryOverAll}
        />

        <EveningReflectionCard
          mood={activeMood}
          onSelectMood={val => {
            setMoodByKey(prev => ({ ...prev, [stateScopeKey]: val }));
            setSavedFeedback(null);
          }}
          selectedTags={activeTags}
          onToggleTag={handleToggleTag}
          note={activeNote}
          onChangeNote={text => {
            setNoteByKey(prev => ({ ...prev, [stateScopeKey]: text }));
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
    gap: mobileTheme.spacing.lg,
    paddingBottom: mobileTheme.spacing.xl,
  },
}));
