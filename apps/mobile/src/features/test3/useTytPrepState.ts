import { useMemo, useRef, useState } from "react";
import type { UndoToastState } from "@/components/ui/UndoToast";
import type {
  TytErrorCause,
  TytFlaggedTopic,
  TytGoalConfig,
  TytMockEntry,
  TytPlanDayKey,
  TytPlanItem,
  TytReviewTopic,
  TytSectionInput,
  TytSectionKey,
  TytStudyLog,
} from "./types";
import { buildMockEntry, computeMockDelta, computeTytDaysLeft, nextSpacedInterval } from "./tytData";
import { createInitialTytState } from "./tytSeed";

/** Encapsulates TYT exam prep workspace state, mock-to-plan loop actions, and undoable mutations. */
export function useTytPrepState() {
  const initial = useMemo(() => createInitialTytState(), []);
  const idCounter = useRef(100);
  const nextId = (prefix: string): string => `${prefix}-${idCounter.current++}`;

  const [selectedPlanDay, setSelectedPlanDay] = useState<TytPlanDayKey>(initial.todayDay);
  const [goal, setGoal] = useState<TytGoalConfig>(initial.goal);
  const [mocks, setMocks] = useState<TytMockEntry[]>(initial.mocks);
  const [plan, setPlan] = useState<TytPlanItem[]>(initial.plan);
  const [reviews, setReviews] = useState<TytReviewTopic[]>(initial.reviews);
  const [logs, setLogs] = useState<TytStudyLog[]>(initial.logs);
  const [dismissedReviewIds, setDismissedReviewIds] = useState<readonly string[]>([]);
  const [toast, setToast] = useState<UndoToastState>(null);

  const daysLeft = computeTytDaysLeft(initial.todayKey, goal.examDateKey);
  const latestMock = mocks[0] ?? null;
  const latestDelta = latestMock ? computeMockDelta(mocks, latestMock.id).totalDelta : null;
  const todayPlanItems = useMemo(() => plan.filter(item => item.day === initial.todayDay), [plan, initial.todayDay]);
  const todayLogs = useMemo(() => logs.filter(item => item.dateKey === initial.todayKey), [logs, initial.todayKey]);
  const suggestedReview = useMemo(
    () => reviews.find(item => item.isDueToday && !item.addedToPlan && !dismissedReviewIds.includes(item.id)) ?? null,
    [reviews, dismissedReviewIds]
  );

  const markWeekDayDone = (day: TytPlanDayKey) => {
    setGoal(prev =>
      prev.completedDaysThisWeek.includes(day)
        ? prev
        : { ...prev, completedDaysThisWeek: [...prev.completedDaysThisWeek, day] }
    );
  };

  const toggleWeekDay = (day: TytPlanDayKey) => {
    setGoal(prev => ({
      ...prev,
      completedDaysThisWeek: prev.completedDaysThisWeek.includes(day)
        ? prev.completedDaysThisWeek.filter(d => d !== day)
        : [...prev.completedDaysThisWeek, day],
    }));
  };

  const togglePlanDone = (planId: string) => {
    const target = plan.find(item => item.id === planId);
    setPlan(prev => prev.map(item => (item.id === planId ? { ...item, done: !item.done } : item)));
    if (target && !target.done && target.day === initial.todayDay) {
      markWeekDayDone(initial.todayDay);
    }
  };

  const deletePlan = (planId: string) => {
    const removed = plan.find(item => item.id === planId);
    if (!removed) return;
    setPlan(prev => prev.filter(item => item.id !== planId));
    setToast({
      id: nextId("toast"),
      message: `${removed.topic} plandan kaldırıldı`,
      onUndo: () => setPlan(prev => [...prev, removed]),
    });
  };

  const scheduleTopicToToday = (params: {
    section: TytSectionKey;
    topic: string;
    source: TytPlanItem["source"];
    reviewId?: string;
    toastLabel: string;
  }) => {
    const newId = nextId("plan");
    const newItem: TytPlanItem = {
      id: newId,
      day: initial.todayDay,
      timeSlot: null,
      section: params.section,
      topic: params.topic,
      targetMinutes: 25,
      targetQuestions: 15,
      done: false,
      recurring: false,
      source: params.source,
    };
    setPlan(prev => [...prev, newItem]);
    if (params.reviewId) {
      setReviews(prev => prev.map(r => (r.id === params.reviewId ? { ...r, addedToPlan: true } : r)));
    }
    setToast({
      id: nextId("toast"),
      message: params.toastLabel,
      onUndo: () => {
        setPlan(prev => prev.filter(item => item.id !== newId));
        if (params.reviewId) {
          setReviews(prev => prev.map(r => (r.id === params.reviewId ? { ...r, addedToPlan: false } : r)));
        }
      },
    });
  };

  const advanceReview = (reviewId: string) => {
    const target = reviews.find(r => r.id === reviewId);
    if (!target) return;
    const progression = nextSpacedInterval(target.intervalDays);
    setReviews(prev =>
      prev.map(r =>
        r.id === reviewId
          ? { ...r, intervalDays: progression.next, dueLabel: progression.dueLabel, isDueToday: false }
          : r
      )
    );
    setToast({
      id: nextId("toast"),
      message: progression.completedCycle
        ? `${target.topic} aralıklı tekrar döngüsü tamamlandı`
        : `${target.topic}: sonraki tekrar ${progression.dueLabel}`,
      onUndo: () => setReviews(prev => prev.map(r => (r.id === reviewId ? target : r))),
    });
  };

  const saveMock = (payload: {
    title: string;
    durationMinutes: number;
    counts: Record<TytSectionKey, TytSectionInput>;
    dominantCause: TytErrorCause;
    flaggedTopics: TytFlaggedTopic[];
  }) => {
    const created = buildMockEntry({
      id: nextId("mock"),
      title: payload.title,
      dateKey: initial.todayKey,
      durationMinutes: payload.durationMinutes,
      counts: payload.counts,
      dominantCause: payload.dominantCause,
      flaggedTopics: payload.flaggedTopics,
    });
    setMocks(prev => [created, ...prev]);

    const newReviews: TytReviewTopic[] = [];
    for (const flag of payload.flaggedTopics) {
      if (!reviews.some(r => r.section === flag.section && r.topic === flag.topic)) {
        newReviews.push({
          id: nextId("rev"),
          section: flag.section,
          topic: flag.topic,
          cause: flag.cause,
          intervalDays: 1,
          dueLabel: "Bugün tekrar",
          isDueToday: true,
          wrongNote: `${payload.title} denemesinde eksik olarak işaretlendi.`,
          addedToPlan: false,
        });
      }
    }
    if (newReviews.length > 0) setReviews(prev => [...newReviews, ...prev]);
    markWeekDayDone(initial.todayDay);
    setToast({
      id: nextId("toast"),
      message:
        newReviews.length > 0
          ? `Deneme kaydedildi · ${newReviews.length} konu tekrar kuyruğuna eklendi`
          : "TYT denemesi kaydedildi",
    });
  };

  const addFlaggedToPlan = (mock: TytMockEntry) => {
    const addedIds: string[] = [];
    const createdItems: TytPlanItem[] = mock.flaggedTopics.map(flag => {
      const id = nextId("plan");
      addedIds.push(id);
      return {
        id,
        day: initial.todayDay,
        timeSlot: null,
        section: flag.section,
        topic: flag.topic,
        targetMinutes: 25,
        targetQuestions: 15,
        done: false,
        recurring: false,
        source: "mock_loop",
      };
    });
    if (createdItems.length === 0) return;
    setPlan(prev => [...prev, ...createdItems]);
    setToast({
      id: nextId("toast"),
      message: `${createdItems.length} eksik konu bugünün planına eklendi`,
      onUndo: () => setPlan(prev => prev.filter(item => !addedIds.includes(item.id))),
    });
  };

  const saveStudyLog = (payload: {
    section: TytSectionKey;
    topic: string;
    minutes: number;
    correct: number;
    incorrect: number;
    cause: TytErrorCause | null;
  }) => {
    const newLog: TytStudyLog = { id: nextId("log"), dateKey: initial.todayKey, ...payload };
    setLogs(prev => [newLog, ...prev]);
    markWeekDayDone(initial.todayDay);
    setToast({
      id: nextId("toast"),
      message: `${payload.topic} · ${payload.minutes} dk kaydedildi`,
      onUndo: () => setLogs(prev => prev.filter(item => item.id !== newLog.id)),
    });
  };

  const addCustomPlan = (payload: {
    day: TytPlanDayKey;
    timeSlot: string | null;
    section: TytSectionKey;
    topic: string;
    targetMinutes: number;
    targetQuestions: number;
    recurring: boolean;
  }) => {
    const item: TytPlanItem = { id: nextId("plan"), ...payload, done: false, source: "manual" };
    setPlan(prev => [...prev, item]);
    setSelectedPlanDay(payload.day);
    setToast({
      id: nextId("toast"),
      message: `${payload.topic} plana eklendi`,
      onUndo: () => setPlan(prev => prev.filter(p => p.id !== item.id)),
    });
  };

  const updateGoal = (updates: Pick<TytGoalConfig, "targetNet" | "targetRank" | "targetProgram" | "weeklyDayGoal">) => {
    setGoal(prev => ({ ...prev, ...updates }));
    setToast({ id: nextId("toast"), message: "TYT hedefin güncellendi" });
  };

  const dismissSuggestion = (reviewId: string) => setDismissedReviewIds(prev => [...prev, reviewId]);
  const dismissToast = () => setToast(null);

  return {
    todayKey: initial.todayKey,
    todayDay: initial.todayDay,
    selectedPlanDay,
    setSelectedPlanDay,
    goal,
    mocks,
    plan,
    reviews,
    logs,
    toast,
    daysLeft,
    latestMock,
    latestDelta,
    todayPlanItems,
    todayLogs,
    suggestedReview,
    toggleWeekDay,
    togglePlanDone,
    deletePlan,
    scheduleTopicToToday,
    advanceReview,
    saveMock,
    addFlaggedToPlan,
    saveStudyLog,
    addCustomPlan,
    updateGoal,
    dismissSuggestion,
    dismissToast,
  };
}
