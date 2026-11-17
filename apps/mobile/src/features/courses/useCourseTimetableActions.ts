import { useMemo, useState } from "react";
import type { CourseDto, CourseSlotDto } from "@personalhub/api-client";
import { generateCoursePeriodSlots, type CoursePeriodSlot, type CourseSettingsData } from "@personalhub/shared";
import { getMutationError } from "@/components/ui/QueryState";
import type { UndoToastState } from "@/components/ui/UndoToast";
import {
  isOptimisticSlotId,
  useApplyCourseDayPlans,
  useCreateCourse,
  useDeleteCourse,
  useDeleteCourseSlot,
  useUpdateCourse,
  useUpdateCourseSettings,
  useUpsertCourseSlot,
  type CourseColorKey,
  type CourseDayPlanChange,
} from "./api";
import { dayFullName, getVisibleWeekDays, toCourseSettingsPayload } from "./bellSchedule";

function buildDayPlan(
  dayOfWeek: number,
  slots: readonly { dayOfWeek: number; periodIndex: number; courseId: string }[],
  totalPeriods: number
): Map<number, string | null> {
  const plan = new Map<number, string | null>();
  for (let periodIndex = 1; periodIndex <= totalPeriods; periodIndex++) {
    plan.set(periodIndex, null);
  }
  for (const slot of slots) {
    if (slot.dayOfWeek === dayOfWeek && slot.periodIndex <= totalPeriods) {
      plan.set(slot.periodIndex, slot.courseId);
    }
  }
  return plan;
}

interface UseCourseTimetableActionsParams {
  settings: CourseSettingsData;
  serverSlots: readonly CourseSlotDto[];
  todayDayOfWeek: number;
  onToast: (toast: UndoToastState) => void;
}

export function useCourseTimetableActions({
  settings,
  serverSlots,
  todayDayOfWeek,
  onToast,
}: UseCourseTimetableActionsParams) {
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();
  const updateSettingsMutation = useUpdateCourseSettings();
  const upsertSlotMutation = useUpsertCourseSlot();
  const deleteSlotMutation = useDeleteCourseSlot();
  const applyDayPlansMutation = useApplyCourseDayPlans();

  const [selectedDay, setSelectedDay] = useState<number>(todayDayOfWeek);
  const [revealWeekend, setRevealWeekend] = useState(false);
  const [bellSheetOpen, setBellSheetOpen] = useState(false);
  const [dayToolsOpen, setDayToolsOpen] = useState(false);
  const [paintingCourseId, setPaintingCourseId] = useState<string | null>(null);
  const [editorPeriodIndex, setEditorPeriodIndex] = useState<number | null>(null);

  const visibleDays = useMemo(() => getVisibleWeekDays(serverSlots, revealWeekend), [serverSlots, revealWeekend]);
  const effectiveSelectedDay = useMemo(
    () => (visibleDays.some(day => day.dayOfWeek === selectedDay) ? selectedDay : (visibleDays[0]?.dayOfWeek ?? 0)),
    [selectedDay, visibleDays]
  );

  const daysWithLessons = useMemo(() => new Set(serverSlots.map(slot => slot.dayOfWeek)), [serverSlots]);
  const assignedPeriodIndexes = useMemo(() => serverSlots.map(slot => slot.periodIndex), [serverSlots]);

  const slots = useMemo(
    () => generateCoursePeriodSlots(settings, effectiveSelectedDay, serverSlots),
    [settings, effectiveSelectedDay, serverSlots]
  );

  const editingSlot = useMemo(
    () => (editorPeriodIndex !== null ? (slots.find(slot => slot.periodIndex === editorPeriodIndex) ?? null) : null),
    [editorPeriodIndex, slots]
  );

  const handleSaveBellSettings = async (next: CourseSettingsData) => {
    const previousSettings = settings;
    const removedSlots = serverSlots.filter(slot => slot.periodIndex > next.totalPeriods);
    try {
      await updateSettingsMutation.mutateAsync(toCourseSettingsPayload(next));
      setBellSheetOpen(false);
      onToast({
        id: `bell-save-${Date.now()}`,
        message: "Zil saatleri güncellendi.",
        onUndo: () => {
          void (async () => {
            try {
              await updateSettingsMutation.mutateAsync(toCourseSettingsPayload(previousSettings));
              if (removedSlots.length > 0) {
                const restoreByDay = new Map<number, Map<number, string | null>>();
                for (const slot of removedSlots) {
                  let plan = restoreByDay.get(slot.dayOfWeek);
                  if (!plan) {
                    plan = new Map<number, string | null>();
                    restoreByDay.set(slot.dayOfWeek, plan);
                  }
                  plan.set(slot.periodIndex, slot.courseId);
                }
                const changes: CourseDayPlanChange[] = Array.from(restoreByDay.entries()).map(([dayOfWeek, plan]) => ({
                  dayOfWeek,
                  plan,
                }));
                await applyDayPlansMutation.mutateAsync(changes);
              }
            } catch (undoError) {
              onToast({
                id: `bell-undo-err-${Date.now()}`,
                message: getMutationError(undoError, "Zil saatleri geri alınamadı."),
              });
            }
          })();
        },
      });
    } catch (error) {
      onToast({
        id: `bell-save-err-${Date.now()}`,
        message: getMutationError(error, "Zil saatleri kaydedilemedi."),
      });
    }
  };

  const handleSlotPress = (slot: CoursePeriodSlot, paintingCourse: CourseDto | null) => {
    if (!paintingCourse) {
      setEditorPeriodIndex(slot.periodIndex);
      return;
    }
    if (slot.assignment?.courseId === paintingCourse.id) {
      if (!isOptimisticSlotId(slot.assignment.id)) {
        deleteSlotMutation.mutate(slot.assignment.id, {
          onError: error => {
            onToast({
              id: `paint-del-err-${Date.now()}`,
              message: getMutationError(error, "Ders bu saatten kaldırılamadı."),
            });
          },
        });
      }
      return;
    }
    upsertSlotMutation.mutate(
      {
        dayOfWeek: effectiveSelectedDay,
        periodIndex: slot.periodIndex,
        courseId: paintingCourse.id,
      },
      {
        onError: error => {
          onToast({
            id: `paint-assign-err-${Date.now()}`,
            message: getMutationError(error, "Ders bu saate yerleştirilemedi."),
          });
        },
      }
    );
  };

  const handleCopyDayToDays = async (targetDays: readonly number[]) => {
    const sourcePlan = buildDayPlan(effectiveSelectedDay, serverSlots, settings.totalPeriods);
    const previousChanges: CourseDayPlanChange[] = targetDays.map(dayOfWeek => ({
      dayOfWeek,
      plan: buildDayPlan(dayOfWeek, serverSlots, settings.totalPeriods),
    }));
    const nextChanges: CourseDayPlanChange[] = targetDays.map(dayOfWeek => ({
      dayOfWeek,
      plan: sourcePlan,
    }));

    try {
      await applyDayPlansMutation.mutateAsync(nextChanges);
      setDayToolsOpen(false);
      onToast({
        id: `copy-day-${Date.now()}`,
        message: `${dayFullName(effectiveSelectedDay)} programı ${targetDays.length} güne kopyalandı.`,
        onUndo: () => {
          void (async () => {
            try {
              await applyDayPlansMutation.mutateAsync(previousChanges);
            } catch (undoError) {
              onToast({
                id: `copy-undo-err-${Date.now()}`,
                message: getMutationError(undoError, "Kopyalama geri alınamadı."),
              });
            }
          })();
        },
      });
    } catch (error) {
      onToast({
        id: `copy-day-err-${Date.now()}`,
        message: getMutationError(error, "Gün kopyalanamadı."),
      });
    }
  };

  const handleClearSelectedDay = async () => {
    const dayToClear = effectiveSelectedDay;
    const previousPlan = buildDayPlan(dayToClear, serverSlots, settings.totalPeriods);
    const emptyPlan = buildDayPlan(dayToClear, [], settings.totalPeriods);

    try {
      await applyDayPlansMutation.mutateAsync([{ dayOfWeek: dayToClear, plan: emptyPlan }]);
      setDayToolsOpen(false);
      onToast({
        id: `clear-day-${Date.now()}`,
        message: `${dayFullName(dayToClear)} programı temizlendi.`,
        onUndo: () => {
          void (async () => {
            try {
              await applyDayPlansMutation.mutateAsync([{ dayOfWeek: dayToClear, plan: previousPlan }]);
            } catch (undoError) {
              onToast({
                id: `clear-undo-err-${Date.now()}`,
                message: getMutationError(undoError, "Temizleme geri alınamadı."),
              });
            }
          })();
        },
      });
    } catch (error) {
      onToast({
        id: `clear-day-err-${Date.now()}`,
        message: getMutationError(error, "Gün temizlenemedi."),
      });
    }
  };

  const handleAssignExistingCourse = async (courseId: string) => {
    if (editorPeriodIndex === null) return;
    try {
      await upsertSlotMutation.mutateAsync({
        dayOfWeek: effectiveSelectedDay,
        periodIndex: editorPeriodIndex,
        courseId,
      });
      setEditorPeriodIndex(null);
      onToast({ id: `slot-assign-${Date.now()}`, message: "Ders saate atandı." });
    } catch (error) {
      onToast({ id: `slot-assign-err-${Date.now()}`, message: getMutationError(error, "Ders atanamadı.") });
    }
  };

  const handleSaveCourseAndAssign = async (draft: {
    courseId?: string;
    name: string;
    teacher: string | null;
    room: string | null;
    color: CourseColorKey;
  }) => {
    if (editorPeriodIndex === null) return;
    try {
      let targetCourseId = draft.courseId;
      if (targetCourseId) {
        await updateCourseMutation.mutateAsync({
          id: targetCourseId,
          payload: {
            name: draft.name,
            teacher: draft.teacher,
            room: draft.room,
            color: draft.color,
          },
        });
      } else {
        const created = await createCourseMutation.mutateAsync({
          name: draft.name,
          teacher: draft.teacher,
          room: draft.room,
          color: draft.color,
        });
        targetCourseId = created.id;
      }

      await upsertSlotMutation.mutateAsync({
        dayOfWeek: effectiveSelectedDay,
        periodIndex: editorPeriodIndex,
        courseId: targetCourseId,
      });
      setEditorPeriodIndex(null);
      onToast({ id: `slot-save-${Date.now()}`, message: "Ders kaydedildi ve programa eklendi." });
    } catch (error) {
      onToast({ id: `slot-save-err-${Date.now()}`, message: getMutationError(error, "İşlem tamamlanamadı.") });
    }
  };

  const handleRemoveFromSlot = async (slotId: string) => {
    try {
      await deleteSlotMutation.mutateAsync(slotId);
      setEditorPeriodIndex(null);
      onToast({ id: `slot-del-${Date.now()}`, message: "Ders bu saatten kaldırıldı." });
    } catch (error) {
      onToast({ id: `slot-del-err-${Date.now()}`, message: getMutationError(error, "Kaldırılamadı.") });
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await deleteCourseMutation.mutateAsync(courseId);
      setEditorPeriodIndex(null);
      onToast({ id: `course-del-${Date.now()}`, message: "Ders ve programdaki yerleri silindi." });
    } catch (error) {
      onToast({ id: `course-del-err-${Date.now()}`, message: getMutationError(error, "Ders silinemedi.") });
    }
  };

  const isSubmittingModal =
    createCourseMutation.isPending ||
    updateCourseMutation.isPending ||
    upsertSlotMutation.isPending ||
    deleteSlotMutation.isPending ||
    deleteCourseMutation.isPending;

  return {
    visibleDays,
    effectiveSelectedDay,
    revealWeekend,
    setRevealWeekend,
    setSelectedDay,
    bellSheetOpen,
    setBellSheetOpen,
    dayToolsOpen,
    setDayToolsOpen,
    paintingCourseId,
    setPaintingCourseId,
    editorPeriodIndex,
    setEditorPeriodIndex,
    daysWithLessons,
    assignedPeriodIndexes,
    slots,
    editingSlot,
    isSavingSettings: updateSettingsMutation.isPending,
    isApplyingDayPlans: applyDayPlansMutation.isPending,
    isSubmittingModal,
    handleSaveBellSettings,
    handleSlotPress,
    handleCopyDayToDays,
    handleClearSelectedDay,
    handleAssignExistingCourse,
    handleSaveCourseAndAssign,
    handleRemoveFromSlot,
    handleDeleteCourse,
  };
}
