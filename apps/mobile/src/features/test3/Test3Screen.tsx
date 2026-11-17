import { useState } from "react";
import { View } from "react-native";
import { Screen } from "@/components/Screen";
import { SegmentedControl } from "@/components/ui/Chip";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast } from "@/components/ui/UndoToast";
import { mobileTheme, themedStyles } from "@/theme";
import { TytAddPlanSheet } from "./TytAddPlanSheet";
import { TytAnalysisTab } from "./TytAnalysisTab";
import { TytGoalSheet } from "./TytGoalSheet";
import { TytHeroStrip } from "./TytHeroStrip";
import { TytMockDetailSheet } from "./TytMockDetailSheet";
import { TytMockEntrySheet } from "./TytMockEntrySheet";
import { TytMocksTab } from "./TytMocksTab";
import { TytPlanTab } from "./TytPlanTab";
import { TytStudyLogSheet } from "./TytStudyLogSheet";
import { TytTodayTab } from "./TytTodayTab";
import type { ChartMode, StatsPeriod, TytMockEntry, TytPlanDayKey, TytSectionKey, TytSubTab } from "./types";
import { useTytPrepState } from "./useTytPrepState";

const SUB_TAB_OPTIONS = [
  { value: "today", label: "Bugün" },
  { value: "plan", label: "Plan" },
  { value: "mocks", label: "Deneme" },
  { value: "analysis", label: "Analiz" },
] as const;

/** Minimal, modern TYT exam preparation workspace closing the mock -> weak-topic -> plan loop. */
export function Test3Screen() {
  const prep = useTytPrepState();
  const [subTab, setSubTab] = useState<TytSubTab>("today");
  const [statsPeriod, setStatsPeriod] = useState<StatsPeriod>("30d");
  const [chartMode, setChartMode] = useState<ChartMode>("trend");
  const [goalSheetOpen, setGoalSheetOpen] = useState(false);
  const [mockEntryOpen, setMockEntryOpen] = useState(false);
  const [selectedMock, setSelectedMock] = useState<TytMockEntry | null>(null);
  const [addPlanDay, setAddPlanDay] = useState<TytPlanDayKey | null>(null);
  const [studyModal, setStudyModal] = useState<{
    open: boolean;
    section?: TytSectionKey;
    topic?: string;
    autoStart?: boolean;
  }>({ open: false });

  return (
    <View style={styles.host}>
      <Screen>
        <View style={styles.page}>
          <ScreenHeader
            variant="inline"
            eyebrow="TYT Hazırlık"
            title="Devam TYT"
            subtitle="Deneme → eksik konu → günlük plan"
          />

          <TytHeroStrip
            daysLeft={prep.daysLeft}
            latestNet={prep.latestMock ? prep.latestMock.totalNet : null}
            latestDelta={prep.latestDelta}
            goal={prep.goal}
            onOpenGoal={() => setGoalSheetOpen(true)}
            onToggleWeekDay={prep.toggleWeekDay}
          />

          <SegmentedControl options={SUB_TAB_OPTIONS} value={subTab} onChange={setSubTab} />

          {subTab === "today" ? (
            <TytTodayTab
              planItems={prep.todayPlanItems}
              todayLogs={prep.todayLogs}
              suggestedReview={prep.suggestedReview}
              onTogglePlanDone={prep.togglePlanDone}
              onStartTimerForPlan={item =>
                setStudyModal({ open: true, section: item.section, topic: item.topic, autoStart: true })
              }
              onAcceptSuggestion={review =>
                prep.scheduleTopicToToday({
                  section: review.section,
                  topic: review.topic,
                  source: "mock_loop",
                  reviewId: review.id,
                  toastLabel: `${review.topic} bugünün planına eklendi`,
                })
              }
              onDismissSuggestion={prep.dismissSuggestion}
              onOpenStudyLog={() => setStudyModal({ open: true, autoStart: false })}
              onOpenAddPlan={() => setAddPlanDay(prep.todayDay)}
            />
          ) : null}

          {subTab === "plan" ? (
            <TytPlanTab
              selectedDay={prep.selectedPlanDay}
              todayDay={prep.todayDay}
              allPlanItems={prep.plan}
              onSelectDay={prep.setSelectedPlanDay}
              onTogglePlanDone={prep.togglePlanDone}
              onDeletePlan={prep.deletePlan}
              onStartTimerForPlan={item =>
                setStudyModal({ open: true, section: item.section, topic: item.topic, autoStart: true })
              }
              onOpenAddPlan={day => setAddPlanDay(day)}
            />
          ) : null}

          {subTab === "mocks" ? (
            <TytMocksTab
              mocks={prep.mocks}
              targetNet={prep.goal.targetNet}
              onOpenNewMock={() => setMockEntryOpen(true)}
              onSelectMock={setSelectedMock}
            />
          ) : null}

          {subTab === "analysis" ? (
            <TytAnalysisTab
              period={statsPeriod}
              chartMode={chartMode}
              todayKey={prep.todayKey}
              targetNet={prep.goal.targetNet}
              mocks={prep.mocks}
              logs={prep.logs}
              reviews={prep.reviews}
              onChangePeriod={setStatsPeriod}
              onChangeChartMode={setChartMode}
              onAdvanceReview={prep.advanceReview}
              onPlanReview={review =>
                prep.scheduleTopicToToday({
                  section: review.section,
                  topic: review.topic,
                  source: "spaced_review",
                  reviewId: review.id,
                  toastLabel: `${review.topic} bugünün planına eklendi`,
                })
              }
            />
          ) : null}
        </View>
      </Screen>

      <TytGoalSheet
        visible={goalSheetOpen}
        goal={prep.goal}
        onClose={() => setGoalSheetOpen(false)}
        onSaveGoal={prep.updateGoal}
      />

      <TytMockEntrySheet visible={mockEntryOpen} onClose={() => setMockEntryOpen(false)} onSaveMock={prep.saveMock} />

      <TytMockDetailSheet
        mock={selectedMock}
        allMocks={prep.mocks}
        onClose={() => setSelectedMock(null)}
        onAddFlaggedToPlan={prep.addFlaggedToPlan}
      />

      <TytAddPlanSheet
        visible={addPlanDay !== null}
        defaultDay={addPlanDay ?? prep.todayDay}
        onClose={() => setAddPlanDay(null)}
        onAddPlan={prep.addCustomPlan}
      />

      <TytStudyLogSheet
        visible={studyModal.open}
        initialSection={studyModal.section}
        initialTopic={studyModal.topic}
        autoStartTimer={studyModal.autoStart}
        onClose={() => setStudyModal({ open: false })}
        onSaveLog={prep.saveStudyLog}
      />

      <UndoToast toast={prep.toast} onDismiss={prep.dismissToast} />
    </View>
  );
}

const styles = themedStyles(() => ({
  host: { flex: 1 },
  page: { gap: mobileTheme.spacing.md },
}));
