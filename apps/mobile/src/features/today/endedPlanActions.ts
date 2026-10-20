import { addDaysToKey, extendedBlockEnd, type FocusTimerState, type PlanBlock } from "@personalhub/shared";
import type { UndoToastState } from "@/components/ui/UndoToast";
import { planActions } from "@/features/plan/planStore";
import { focusTimerActions } from "@/features/today/focusTimerStore";

const EXTEND_MINUTES = 15;

type EndedPlanActions = {
  /** Planı 15 dk uzatır; odaktaki plan gün sonuna sığmıyorsa undefined (düğme gösterilmez). */
  extend: ((block: PlanBlock) => void) | undefined;
  moveToTomorrow: (block: PlanBlock) => void;
};

/**
 * Süresi dolan planın odak kartındaki kararları: +15 dk ve Yarına taşı. İkisi de bildirimle "Geri al" sunar.
 * Tekrarlayan planda yalnız o günün örneği değişir (kural ve diğer günler aynı kalır).
 */
export function createEndedPlanActions(
  todayKey: string,
  focus: PlanBlock | undefined,
  timer: FocusTimerState | null,
  showToast: (toast: UndoToastState) => void
): EndedPlanActions {
  const extend = (block: PlanBlock) => {
    // Basış anındaki saatle hesaplanır; sayaçta tam 15 dk kalır (duraklatmalar düşülür).
    const nextEnd = extendedBlockEnd(block, todayKey, timer, Date.now(), EXTEND_MINUTES);
    if (!nextEnd || !block.end) return;
    const previousEnd = block.end;
    void planActions
      .updateBlock(todayKey, block.id, { end: nextEnd })
      .then(() =>
        showToast({
          id: `extend-${block.id}-${nextEnd}`,
          message: `“${block.title}” 15 dk uzatıldı · bitiş ${nextEnd}.`,
          onUndo: () => void planActions.updateBlock(todayKey, block.id, { end: previousEnd }),
        })
      )
      .catch(() => showToast({ id: `extend-error-${Date.now()}`, message: "Plan uzatılamadı. Yeniden dene." }));
  };

  const moveToTomorrow = (block: PlanBlock) => {
    const previousTimer = timer;
    void planActions
      .moveBlockToDay(todayKey, addDaysToKey(todayKey, 1), block.id)
      .then(move => {
        if (!move) return;
        // Sayaç yalnız taşıma tamamlanınca silinir; "Geri al" onu da geri getirir.
        const ownTimer = previousTimer?.dateKey === todayKey && previousTimer.blockId === block.id;
        if (ownTimer) focusTimerActions.clear();
        showToast({
          id: `move-${block.id}`,
          message: `“${block.title}” yarına taşındı.`,
          onUndo: () => {
            void planActions.undoMove(move);
            if (ownTimer) focusTimerActions.restore(previousTimer);
          },
        });
      })
      .catch(() => showToast({ id: `move-error-${Date.now()}`, message: "Plan taşınamadı. Yeniden dene." }));
  };

  const canExtend =
    focus !== undefined && extendedBlockEnd(focus, todayKey, timer, Date.now(), EXTEND_MINUTES) !== null;
  return { extend: canExtend ? extend : undefined, moveToTomorrow };
}
