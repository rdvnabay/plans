import { useState } from "react";
import { Text, View } from "react-native";
import { addDaysToKey, isTimed, type PlanBlock } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { planActions, type PlanMove } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

type MovePlansSheetProps = {
  /** Panel açıkken taşınacak günün anahtarı; null ise kapalı. */
  dateKey: string | null;
  /** Taşınabilecek (bitmemiş, saatli) planlar. */
  blocks: readonly PlanBlock[];
  onClose: () => void;
  /**
   * Taşıma bitti: `moves` geri almak içindir, `failed` bir planın taşınamadığını (kalanların denenmediğini),
   * `requested` seçilen plan sayısını söyler.
   */
  onMoved: (moves: PlanMove[], failed: boolean, requested: number) => void;
};

/** Dolu günden bazı planları yarına taşı: hiçbiri önceden seçili gelmez, karar kullanıcınındır. */
export function MovePlansSheet({ dateKey, blocks, onClose, onMoved }: MovePlansSheetProps) {
  return (
    <Sheet visible={dateKey !== null} title="Yarına taşı" onClose={onClose}>
      {dateKey ? <MovePlansBody key={dateKey} dateKey={dateKey} blocks={blocks} onMoved={onMoved} /> : null}
    </Sheet>
  );
}

function MovePlansBody({
  dateKey,
  blocks,
  onMoved,
}: Omit<MovePlansSheetProps, "dateKey" | "onClose"> & { dateKey: string }) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [moving, setMoving] = useState(false);

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const move = async () => {
    setMoving(true);
    const moves: PlanMove[] = [];
    let failed = false;
    // Aynı güne eşzamanlı yazımlar birbirini ezmesin diye planlar sırayla taşınır.
    try {
      for (const id of selected) {
        const result = await planActions.moveBlockToDay(dateKey, addDaysToKey(dateKey, 1), id);
        if (result) moves.push(result);
      }
    } catch {
      // O ana kadar taşınanlar korunur ve geri alınabilir; kalanlar için kullanıcıya bildirilir.
      failed = true;
    }
    setMoving(false);
    onMoved(moves, failed, selected.size);
  };

  return (
    <View style={styles.body}>
      <Text style={styles.hint}>Seçtiğin planlar yarına taşınır; tekrarlayan planda yalnız bu günün örneği.</Text>
      <View style={styles.chips}>
        {blocks.map(block => (
          <Chip
            key={block.id}
            label={isTimed(block) ? `${block.start} ${block.title}` : block.title}
            icon={selected.has(block.id) ? "arrow-forward-circle" : "ellipse-outline"}
            selected={selected.has(block.id)}
            disabled={moving}
            onPress={() => toggle(block.id)}
          />
        ))}
      </View>
      <Button
        label={selected.size ? `${selected.size} planı yarına taşı` : "Taşınacak planları seç"}
        onPress={() => void move()}
        loading={moving}
        disabled={selected.size === 0}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  body: { gap: mobileTheme.spacing.md },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: mobileTheme.spacing.sm },
}));
