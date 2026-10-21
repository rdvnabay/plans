import { useState } from "react";
import { getPlanLoad, isTimed, type DayPlanData, type PlanBlock } from "@personalhub/shared";
import type { UndoToastState } from "@/components/ui/UndoToast";
import { MovePlansSheet } from "@/features/plan/MovePlansSheet";
import { PlanLoadNotice } from "@/features/plan/PlanLoadNotice";
import { planActions, type PlanMove } from "@/features/plan/planStore";

type PlanLoadAdviceProps = {
  dateKey: string;
  /** Geçmiş günde uyarı gösterilmez. */
  isPast: boolean;
  plan: DayPlanData;
  isComplete: (block: PlanBlock) => boolean;
  showToast: (toast: UndoToastState) => void;
};

/** Dolu gün uyarısı ve "Yarına taşı" paneli; "Şimdi değil" o günü bu oturumda bir daha uyarmaz. */
export function PlanLoadAdvice({ dateKey, isPast, plan, isComplete, showToast }: PlanLoadAdviceProps) {
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(new Set());
  const [movingKey, setMovingKey] = useState<string | null>(null);
  const load = getPlanLoad(plan);
  // Yük yalnız saatli planlardan hesaplanır; "gün içinde" planını taşımak günü hafifletmez.
  const movable = plan.activities.filter(block => isTimed(block) && !isComplete(block));
  // Panel açıkken seçili gün değişirse (ör. derin bağlantı) başka günün listesiyle taşıma yapılmasın diye kapanır;
  // o güne dönülünce kendiliğinden yeniden açılmaz.
  if (movingKey !== null && movingKey !== dateKey) setMovingKey(null);
  const sheetKey = movingKey === dateKey ? movingKey : null;

  // Taşımalar yapıldığı sıranın tersine, sırayla geri alınır; hata olursa kullanıcıya söylenir.
  const undo = async (moves: readonly PlanMove[]) => {
    try {
      for (const move of [...moves].reverse()) await planActions.undoMove(move);
    } catch {
      showToast({ id: `plan-load-undo-error-${Date.now()}`, message: "Bazı planlar geri alınamadı. Yeniden dene." });
    }
  };

  // Bildirim kendi canlı bölgesiyle duyurulur; ayrıca duyurulmaz.
  const moved = (moves: PlanMove[], failed: boolean, requested: number) => {
    setMovingKey(null);
    const message = failed
      ? moves.length
        ? `${moves.length} plan yarına taşındı, kalanlar taşınamadı. Yeniden dene.`
        : "Planlar taşınamadı. Yeniden dene."
      : moves.length
        ? `${moves.length} plan yarına taşındı.`
        : requested
          ? "Seçtiğin planlar zaten taşınmış."
          : null;
    if (!message) return;
    showToast({
      id: `plan-load-move-${Date.now()}`,
      message,
      ...(moves.length ? { onUndo: () => void undo(moves) } : {}),
    });
  };

  const visible = !isPast && load.overloaded && !dismissed.has(dateKey);
  return (
    <>
      {visible ? (
        <PlanLoadNotice
          load={load}
          canMove={movable.length > 0}
          onMove={() => setMovingKey(dateKey)}
          onDismiss={() => setDismissed(new Set([...dismissed, dateKey]))}
        />
      ) : null}
      <MovePlansSheet dateKey={sheetKey} blocks={movable} onClose={() => setMovingKey(null)} onMoved={moved} />
    </>
  );
}
