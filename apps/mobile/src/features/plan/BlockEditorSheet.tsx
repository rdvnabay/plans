import { createEmptyDayPlan, parseClock, type PlanBlock } from "@personalhub/shared";
import { Sheet } from "@/components/ui/Sheet";
import { BlockForm, getInitialDuration } from "@/features/plan/BlockForm";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { usePlanCategories } from "@/features/plan/usePlanCategories";

export type BlockEditorTarget =
  | { mode: "create"; dateKey: string; start: number; duration?: number }
  | { mode: "edit"; dateKey: string; block: PlanBlock };

type BlockEditorSheetProps = {
  target: BlockEditorTarget | null;
  onClose: () => void;
};

/** Plan bloğu ekleme/düzenleme paneli. `target` null ise kapalıdır. */
export function BlockEditorSheet({ target, onClose }: BlockEditorSheetProps) {
  const plan = useDayPlan(target?.dateKey ?? "") ?? createEmptyDayPlan();
  const categories = usePlanCategories();
  if (!target) return <Sheet visible={false} title="" onClose={onClose} />;

  const isEdit = target.mode === "edit";
  const formKey = isEdit ? `edit-${target.block.id}` : `create-${target.dateKey}-${target.start}`;

  return (
    <Sheet visible title={isEdit ? "Bloğu düzenle" : "Blok ekle"} onClose={onClose}>
      <BlockForm
        key={formKey}
        initialStart={isEdit ? (parseClock(target.block.start) ?? 9 * 60) : target.start}
        initialDuration={isEdit ? getInitialDuration(target.block) : (target.duration ?? 30)}
        initialTitle={isEdit ? target.block.title : ""}
        initialCategory={isEdit ? target.block.category : "Genel"}
        categories={categories}
        existingBlocks={plan.activities}
        editingId={isEdit ? target.block.id : undefined}
        submitLabel={isEdit ? "Kaydet" : "Plana ekle"}
        autoFocus={!isEdit}
        onSubmit={draft => {
          if (isEdit) void planActions.updateBlock(target.dateKey, target.block.id, draft);
          else void planActions.addBlock(target.dateKey, draft);
          onClose();
        }}
        onDelete={
          isEdit
            ? () => {
                void planActions.removeBlock(target.dateKey, target.block.id);
                onClose();
              }
            : undefined
        }
      />
    </Sheet>
  );
}
