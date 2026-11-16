import {
  addDaysToKey,
  extendedBlockEnd,
  shiftBlockTime,
  snapBlockToNow,
  type FocusTimerState,
  type PlanBlock,
} from "@personalhub/shared";
import type { UndoToastState } from "@/components/ui/UndoToast";
import { planActions } from "@/features/plan";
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
    focus !== undefined ? extendedBlockEnd(focus, todayKey, timer, Date.now(), EXTEND_MINUTES) !== null : true;
  return { extend: canExtend ? extend : undefined, moveToTomorrow };
}

export type TimelinePlanActions = {
  shift: (block: PlanBlock, deltaMinutes: number) => void;
  snapToNow: (block: PlanBlock, nowMinutes: number) => void;
  moveToTomorrow: (block: PlanBlock) => void;
};

/**
 * Saatlik akış çizelgesinde yeniden planlama eylemleri: saat öteleme, şimdiye çekme ve yarına taşıma.
 * Hepsi bildirimle "Geri al" (undo) sunar.
 */
export function createTimelinePlanActions(
  todayKey: string,
  showToast: (toast: UndoToastState) => void
): TimelinePlanActions {
  const shift = (block: PlanBlock, deltaMinutes: number) => {
    const nextTimes = shiftBlockTime(block, deltaMinutes);
    if (!nextTimes) return;
    const previous = { start: block.start, end: block.end };
    void planActions
      .updateBlock(todayKey, block.id, nextTimes)
      .then(() =>
        showToast({
          id: `shift-${block.id}-${Date.now()}`,
          message: `“${block.title}” ${deltaMinutes > 0 ? `+${deltaMinutes}` : deltaMinutes} dk ötelendi (${nextTimes.start} - ${nextTimes.end}).`,
          onUndo: () => void planActions.updateBlock(todayKey, block.id, previous),
        })
      )
      .catch(() => showToast({ id: `shift-error-${Date.now()}`, message: "Plan saati güncellenemedi. Yeniden dene." }));
  };

  const snapToNow = (block: PlanBlock, nowMinutes: number) => {
    const nextTimes = snapBlockToNow(block, nowMinutes);
    const previous = { start: block.start, end: block.end };
    void planActions
      .updateBlock(todayKey, block.id, nextTimes)
      .then(() =>
        showToast({
          id: `snap-${block.id}-${Date.now()}`,
          message: `“${block.title}” şimdiye alındı (${nextTimes.start} - ${nextTimes.end}).`,
          onUndo: () => void planActions.updateBlock(todayKey, block.id, previous),
        })
      )
      .catch(() => showToast({ id: `snap-error-${Date.now()}`, message: "Plan saati güncellenemedi. Yeniden dene." }));
  };

  const moveToTomorrow = (block: PlanBlock) => {
    void planActions
      .moveBlockToDay(todayKey, addDaysToKey(todayKey, 1), block.id)
      .then(move => {
        if (!move) return;
        showToast({
          id: `move-${block.id}`,
          message: `“${block.title}” yarına taşındı.`,
          onUndo: () => void planActions.undoMove(move),
        });
      })
      .catch(() => showToast({ id: `move-error-${Date.now()}`, message: "Plan taşınamadı. Yeniden dene." }));
  };

  return { shift, snapToNow, moveToTomorrow };
}
