import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { createRecurringInstance, logicalDayKey, type PlanBlock, type RecurringPlan } from "@personalhub/shared";
import { applyScheduleToProgramDraft, type ProgramScheduleInput } from "@/components/ui/ProgramScheduleSection";
import type { UndoToastState } from "@/components/ui/UndoToast";
import { planActions, recurringActions, useDayPlan, useRecurringPlans } from "@/features/plan";
import {
  filterStorePrograms,
  findActiveProgramRule,
  programEndDateKey,
  STORE_MINI_ROUTINES,
  STORE_PROGRAMS,
  weekdaysForProgram,
  type StoreCategoryId,
  type StoreLevelFilter,
  type StoreMiniRoutine,
  type StoreProgram,
} from "@/features/store/storeCatalog";
import { useNow } from "@/hooks/useNow";

/** Mağaza filtreleme, program ekleme/güncelleme/çıkarma ve günlük mini rutin durumlarını yönetir. */
export function useStorePrograms() {
  const now = useNow();
  const todayKey = logicalDayKey(now);

  const recurringPlans = useRecurringPlans();
  const todayPlan = useDayPlan(todayKey);
  const rulesRef = useRef<readonly RecurringPlan[] | null>(recurringPlans);
  const todayActivitiesRef = useRef<readonly PlanBlock[]>(todayPlan?.activities ?? []);
  useEffect(() => {
    rulesRef.current = recurringPlans;
  }, [recurringPlans]);
  useEffect(() => {
    todayActivitiesRef.current = todayPlan?.activities ?? [];
  }, [todayPlan]);

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<StoreCategoryId | null>(null);
  const [activeLevel, setActiveLevel] = useState<StoreLevelFilter>("Tümü");
  const pendingIdsRef = useRef<Set<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set());
  const [toast, setToast] = useState<UndoToastState>(null);

  const dismissToast = useCallback(() => setToast(null), []);

  const notify = useCallback((message: string, onUndo?: () => void) => {
    setToast({ id: `${Date.now()}`, message, ...(onUndo ? { onUndo } : {}) });
    AccessibilityInfo.announceForAccessibility(message);
  }, []);

  const filteredPrograms = useMemo(
    () => filterStorePrograms(STORE_PROGRAMS, activeCategory, activeLevel, query),
    [activeCategory, activeLevel, query]
  );

  const activeRuleByProgramId = useMemo(() => {
    const map = new Map<string, RecurringPlan>();
    for (const program of STORE_PROGRAMS) {
      const rule = findActiveProgramRule(program, recurringPlans, todayKey);
      if (rule) map.set(program.id, rule);
    }
    return map;
  }, [recurringPlans, todayKey]);

  const todayRoutineBlockById = useMemo(() => {
    const map = new Map<string, PlanBlock>();
    const activities = todayPlan?.activities ?? [];
    for (const routine of STORE_MINI_ROUTINES) {
      const match = activities.find(
        block =>
          !block.recurringId && block.title === routine.planDraft.title && block.category === routine.planDraft.category
      );
      if (match) map.set(routine.id, match);
    }
    return map;
  }, [todayPlan]);

  const addedRoutineIds = useMemo(() => new Set(todayRoutineBlockById.keys()), [todayRoutineBlockById]);

  const toggleCategory = useCallback((category: StoreCategoryId) => {
    setActiveCategory(prev => (prev === category ? null : category));
  }, []);

  const showAllCategories = useCallback(() => {
    setActiveCategory(null);
    notify("Tüm yaşam alanları görüntüleniyor.");
  }, [notify]);

  const clearFilters = useCallback(() => {
    setActiveCategory(null);
    setActiveLevel("Tümü");
    setQuery("");
    notify("Filtreler temizlendi.");
  }, [notify]);

  const toggleProgram = useCallback(
    async (program: StoreProgram) => {
      if (recurringPlans === null || pendingIdsRef.current.has(program.id)) return;
      pendingIdsRef.current.add(program.id);
      setPendingIds(new Set(pendingIdsRef.current));
      const existingRule = activeRuleByProgramId.get(program.id);

      try {
        if (existingRule) {
          await recurringActions.removeFrom(todayKey, createRecurringInstance(existingRule, todayKey));
          notify(`“${program.title}” planından çıkarıldı.`, () => {
            void recurringActions.create(
              todayKey,
              existingRule.block,
              existingRule.weekdays,
              existingRule.endDate ? { endDate: existingRule.endDate } : undefined
            );
          });
        } else {
          const weekdays = weekdaysForProgram(program.daysPerWeek, todayKey);
          const endDate = programEndDateKey(todayKey, program.durationDays);
          await recurringActions.create(todayKey, program.planDraft, weekdays, { endDate });
          notify(`“${program.title}” planına eklendi.`, () => {
            const addedRule = findActiveProgramRule(program, rulesRef.current, todayKey);
            if (addedRule) {
              void recurringActions.removeFrom(todayKey, createRecurringInstance(addedRule, todayKey));
            }
          });
        }
      } catch {
        notify("Plan güncellenemedi. Yeniden deneyebilirsin.");
      } finally {
        pendingIdsRef.current.delete(program.id);
        setPendingIds(new Set(pendingIdsRef.current));
      }
    },
    [activeRuleByProgramId, notify, recurringPlans, todayKey]
  );

  const saveProgramSchedule = useCallback(
    async (program: StoreProgram, schedule: ProgramScheduleInput) => {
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
          notify(`“${program.title}” planı güncellendi.`);
        } else {
          const endDate = programEndDateKey(todayKey, program.durationDays);
          await recurringActions.create(todayKey, draftWithTime, schedule.weekdays, { endDate });
          notify(`“${program.title}” planına eklendi.`, () => {
            const addedRule = findActiveProgramRule(program, rulesRef.current, todayKey);
            if (addedRule) {
              void recurringActions.removeFrom(todayKey, createRecurringInstance(addedRule, todayKey));
            }
          });
        }
      } catch {
        notify("Plan güncellenemedi. Yeniden deneyebilirsin.");
      } finally {
        pendingIdsRef.current.delete(program.id);
        setPendingIds(new Set(pendingIdsRef.current));
      }
    },
    [activeRuleByProgramId, notify, recurringPlans, todayKey]
  );

  const toggleMiniRoutine = useCallback(
    async (routine: StoreMiniRoutine) => {
      if (todayPlan === null || pendingIdsRef.current.has(routine.id)) return;
      pendingIdsRef.current.add(routine.id);
      setPendingIds(new Set(pendingIdsRef.current));
      const existing = todayRoutineBlockById.get(routine.id);
      try {
        if (existing) {
          await planActions.removeBlock(todayKey, existing.id);
          notify(`“${routine.title}” bugünkü plandan kaldırıldı.`, () => {
            void planActions.addBlock(todayKey, routine.planDraft);
          });
        } else {
          await planActions.addBlock(todayKey, routine.planDraft);
          notify(`“${routine.title}” bugüne eklendi.`, () => {
            const addedBlock = todayActivitiesRef.current.find(
              block =>
                !block.recurringId &&
                block.title === routine.planDraft.title &&
                block.category === routine.planDraft.category
            );
            if (addedBlock) {
              void planActions.removeBlock(todayKey, addedBlock.id);
            }
          });
        }
      } catch {
        notify("Rutin güncellenemedi. Yeniden deneyebilirsin.");
      } finally {
        pendingIdsRef.current.delete(routine.id);
        setPendingIds(new Set(pendingIdsRef.current));
      }
    },
    [notify, todayKey, todayPlan, todayRoutineBlockById]
  );

  return {
    todayKey,
    query,
    setQuery,
    activeCategory,
    activeLevel,
    setActiveLevel,
    filteredPrograms,
    activeRuleByProgramId,
    addedRoutineIds,
    pendingIds,
    toast,
    dismissToast,
    notify,
    toggleCategory,
    showAllCategories,
    clearFilters,
    toggleProgram,
    saveProgramSchedule,
    toggleMiniRoutine,
  };
}
