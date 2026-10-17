import { router } from "expo-router";
import { createEmptyDayPlan, type PlanBlock } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { moduleCatalog } from "@/features/modules/moduleCatalog";
import { PlanForm } from "@/features/plan/PlanForm";
import { planActions, useDayPlan } from "@/features/plan/planStore";

export type BlockEditorTarget =
  | { mode: "create"; dateKey: string; start: number; duration?: number }
  | { mode: "edit"; dateKey: string; block: PlanBlock };

type BlockEditorSheetProps = {
  target: BlockEditorTarget | null;
  onClose: () => void;
};

/** Plan ekleme/düzenleme paneli. `target` null ise kapalıdır. */
export function BlockEditorSheet({ target, onClose }: BlockEditorSheetProps) {
  const plan = useDayPlan(target?.dateKey ?? "") ?? createEmptyDayPlan();
  if (!target) return <Sheet visible={false} title="" onClose={onClose} />;

  const isEdit = target.mode === "edit";
  const formKey = isEdit ? `edit-${target.block.id}` : `create-${target.dateKey}-${target.start}`;
  const linkedModule = isEdit ? moduleCatalog.find(entry => entry.key === target.block.link?.module) : undefined;

  return (
    <Sheet visible title={isEdit ? "Planı düzenle" : "Plan ekle"} onClose={onClose}>
      {linkedModule ? (
        <Button
          label={`${linkedModule.title} ekranında kaydını gir`}
          variant="secondary"
          onPress={() => {
            onClose();
            router.push(linkedModule.route);
          }}
        />
      ) : null}
      <PlanForm
        key={formKey}
        initial={isEdit ? target.block : undefined}
        defaultStart={isEdit ? 9 * 60 : target.start}
        defaultDuration={isEdit ? 30 : (target.duration ?? 30)}
        existingBlocks={plan.activities}
        submitLabel={isEdit ? "Kaydet" : "Plana ekle"}
        autoFocus={!isEdit}
        onSubmit={draft => {
          if (isEdit) void planActions.replaceBlock(target.dateKey, target.block.id, draft);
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
