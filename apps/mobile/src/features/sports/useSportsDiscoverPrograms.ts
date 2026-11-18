import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { createRecurringInstance, logicalDayKey, type RecurringPlan } from "@personalhub/shared";
import { applyScheduleToProgramDraft, type ProgramScheduleInput } from "@/components/ui/ProgramScheduleSection";
import { recurringActions, useRecurringPlans } from "@/features/plan";
import {
  filterSportsPrograms,
  findActiveSportsProgramRule,
  SPORTS_DISCOVER_PROGRAMS,
  sportsProgramEndDateKey,
  type SportsDiscoverProgram,
  type SportsGoalId,
  type SportsLevelFilter,
} from "@/features/sports/sportsDiscoverCatalog";
import { useNow } from "@/hooks/useNow";

type NotifyFn = (message: string, onUndo?: () => void) => void;

/** Spor özet sekmesindeki hedef/seviye/arama filtrelerini ve tekrarlayan plana program ekleme/güncelleme/çıkarmayı yönetir. */
export function useSportsDiscoverPrograms(onNotify: NotifyFn) {
  const now = useNow();
  const todayKey = logicalDayKey(now);

  const recurringPlans = useRecurringPlans();
  const rulesRef = useRef<readonly RecurringPlan[] | null>(recurringPlans);
  useEffect(() => {
    rulesRef.current = recurringPlans;
  }, [recurringPlans]);

  const [query, setQuery] = useState("");
  const [activeGoal, setActiveGoal] = useState<SportsGoalId | null>(null);
  const [activeLevel, setActiveLevel] = useState<SportsLevelFilter>("Tümü");
  const pendingIdsRef = useRef<Set<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set());

  const announceAndNotify = useCallback(
    (message: string, onUndo?: () => void) => {
      AccessibilityInfo.announceForAccessibility(message);
      onNotify(message, onUndo);
    },
    [onNotify]
  );

  const filteredPrograms = useMemo(
    () => filterSportsPrograms(SPORTS_DISCOVER_PROGRAMS, activeGoal, activeLevel, query),
    [activeGoal, activeLevel, query]
  );

  const activeRuleByProgramId = useMemo(() => {
    const map = new Map<string, RecurringPlan>();
    for (const program of SPORTS_DISCOVER_PROGRAMS) {
      const rule = findActiveSportsProgramRule(program, recurringPlans, todayKey);
      if (rule) map.set(program.id, rule);
    }
    return map;
  }, [recurringPlans, todayKey]);

  const toggleGoal = useCallback((goal: SportsGoalId) => {
    setActiveGoal(prev => (prev === goal ? null : goal));
  }, []);

  const clearFilters = useCallback(() => {
    setActiveGoal(null);
    setActiveLevel("Tümü");
    setQuery("");
    announceAndNotify("Filtreler temizlendi.");
  }, [announceAndNotify]);

  const saveProgramSchedule = useCallback(
    async (program: SportsDiscoverProgram, schedule: ProgramScheduleInput) => {
      if (recurringPlans === null || pendingIdsRef.current.has(program.id)) return;
      pendingIdsRef.current.add(program.id);
      setPendingIds(new Set(pendingIdsRef.current));
      const existingRule = activeRuleByProgramId.get(program.id);
      const draftWithTime = applyScheduleToProgramDraft(program.planDraft, schedule, program.sessionDurationMinutes);

      try {
        if (existingRule) {
          await recurringActions.updateFrom(
            todayKey,
            createRecurringInstance(existingRule, todayKey),
            draftWithTime,
            schedule.weekdays,
            existingRule.endDate
          );
          announceAndNotify(`“${program.title}” planı güncellendi.`);
        } else {
          const endDate = sportsProgramEndDateKey(todayKey, program.durationDays);
          await recurringActions.create(todayKey, draftWithTime, schedule.weekdays, { endDate });
          announceAndNotify(`“${program.title}” planına eklendi.`, () => {
            const addedRule = findActiveSportsProgramRule(program, rulesRef.current, todayKey);
            if (addedRule) {
              void recurringActions.removeFrom(todayKey, createRecurringInstance(addedRule, todayKey));
            }
          });
        }
      } catch {
        announceAndNotify("Plan güncellenemedi. Yeniden deneyebilirsin.");
      } finally {
        pendingIdsRef.current.delete(program.id);
        setPendingIds(new Set(pendingIdsRef.current));
      }
    },
    [activeRuleByProgramId, announceAndNotify, recurringPlans, todayKey]
  );

  const removeProgram = useCallback(
    async (program: SportsDiscoverProgram) => {
      const existingRule = activeRuleByProgramId.get(program.id);
      if (!existingRule || recurringPlans === null || pendingIdsRef.current.has(program.id)) return;
      pendingIdsRef.current.add(program.id);
      setPendingIds(new Set(pendingIdsRef.current));

      try {
        await recurringActions.removeFrom(todayKey, createRecurringInstance(existingRule, todayKey));
        announceAndNotify(`“${program.title}” planından çıkarıldı.`, () => {
          void recurringActions.create(
            todayKey,
            existingRule.block,
            existingRule.weekdays,
            existingRule.endDate ? { endDate: existingRule.endDate } : undefined
          );
        });
      } catch {
        announceAndNotify("Plan güncellenemedi. Yeniden deneyebilirsin.");
      } finally {
        pendingIdsRef.current.delete(program.id);
        setPendingIds(new Set(pendingIdsRef.current));
      }
    },
    [activeRuleByProgramId, announceAndNotify, recurringPlans, todayKey]
  );

  const hasActiveFilters = activeGoal !== null || activeLevel !== "Tümü" || query.trim().length > 0;

  return {
    todayKey,
    query,
    setQuery,
    activeGoal,
    activeLevel,
    setActiveLevel,
    filteredPrograms,
    activeRuleByProgramId,
    pendingIds,
    hasActiveFilters,
    toggleGoal,
    clearFilters,
    saveProgramSchedule,
    removeProgram,
  };
}
