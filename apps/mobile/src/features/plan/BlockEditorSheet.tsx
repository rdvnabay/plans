import { useState } from "react";
import { router } from "expo-router";
import { Text } from "react-native";
import { createEmptyDayPlan, type PlanBlock } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { moduleCatalog } from "@/features/modules/moduleCatalog";
import { FALLBACK_START, PlanForm } from "@/features/plan/PlanForm";
import { planActions, recurringActions, useDayPlan, useRecurringPlan } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

export type BlockEditorTarget =
  | { mode: "create"; dateKey: string; start: number | null; duration?: number }
  | { mode: "edit"; dateKey: string; block: PlanBlock };

type BlockEditorSheetProps = {
  target: BlockEditorTarget | null;
  onClose: () => void;
};

type RepeatScope = "series" | "day";

const scopeOptions: readonly { value: RepeatScope; label: string }[] = [
  { value: "series", label: "Bu ve sonraki günler" },
  { value: "day", label: "Yalnızca bu gün" },
];

/** Plan ekleme/düzenleme paneli. `target` null ise kapalıdır. */
export function BlockEditorSheet({ target, onClose }: BlockEditorSheetProps) {
  // Panel kapalıyken gün yüklenmez (boş anahtarla sunucuya istek gitmesin).
  const plan = useDayPlan(target?.dateKey ?? null) ?? createEmptyDayPlan();
  const editedBlock = target?.mode === "edit" ? target.block : undefined;
  const rule = useRecurringPlan(editedBlock?.recurringId);
  const [scope, setScope] = useState<RepeatScope>("series");
  if (!target) return <Sheet visible={false} title="" onClose={onClose} />;

  const isEdit = target.mode === "edit";
  const isSeries = isEdit && Boolean(rule);
  const editsSeries = isSeries && scope === "series";
  const formKey = isEdit ? `edit-${target.block.id}-${scope}` : `create-${target.dateKey}-${target.start}`;
  const linkedModule = isEdit ? moduleCatalog.find(entry => entry.key === target.block.link?.module) : undefined;
  const close = () => {
    setScope("series");
    onClose();
  };

  return (
    <Sheet visible title={isEdit ? "Planı düzenle" : "Plan ekle"} onClose={close}>
      {linkedModule ? (
        <Button
          label={`${linkedModule.title} ekranında kaydını gir`}
          variant="secondary"
          onPress={() => {
            close();
            router.push(linkedModule.route);
          }}
        />
      ) : null}
      {isSeries ? (
        <>
          <Text style={styles.hint}>Bu plan tekrarlanıyor. Değişiklik nereye uygulansın?</Text>
          <SegmentedControl options={scopeOptions} value={scope} onChange={setScope} />
        </>
      ) : null}
      <PlanForm
        key={formKey}
        initial={isEdit ? target.block : undefined}
        defaultStart={isEdit ? FALLBACK_START : target.start}
        defaultDuration={isEdit ? 30 : (target.duration ?? 30)}
        existingBlocks={plan.activities}
        submitLabel={isEdit ? "Kaydet" : "Plana ekle"}
        autoFocus={!isEdit}
        // "Yalnızca bu gün" düzenlemesinde tekrar değiştirilmez.
        repeatDateKey={isSeries && !editsSeries ? undefined : target.dateKey}
        initialWeekdays={rule?.weekdays}
        initialEndDate={rule?.endDate}
        deleteLabel={editsSeries ? "Tekrarı bu günden itibaren sil" : undefined}
        onSubmit={(draft, weekdays, endDate) => {
          if (!isEdit) {
            if (weekdays.length) void recurringActions.create(target.dateKey, draft, weekdays, { endDate });
            else void planActions.addBlock(target.dateKey, draft);
          } else if (editsSeries) {
            void recurringActions.updateFrom(target.dateKey, target.block, draft, weekdays, endDate);
          } else if (!isSeries && weekdays.length) {
            void recurringActions.create(target.dateKey, draft, weekdays, { endDate, replaceBlockId: target.block.id });
          } else {
            void planActions.replaceBlock(target.dateKey, target.block.id, draft);
          }
          close();
        }}
        onDelete={
          isEdit
            ? () => {
                if (editsSeries) void recurringActions.removeFrom(target.dateKey, target.block);
                else void planActions.removeBlock(target.dateKey, target.block.id);
                close();
              }
            : undefined
        }
      />
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
}));
