import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Sheet } from "@/components/ui/Sheet";
import { TextField } from "@/components/ui/TextField";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytGoalConfig } from "./types";

type TytGoalSheetProps = {
  visible: boolean;
  goal: TytGoalConfig;
  onClose: () => void;
  onSaveGoal: (next: Pick<TytGoalConfig, "targetNet" | "targetRank" | "targetProgram" | "weeklyDayGoal">) => void;
};

/** Goal & calm weekly rhythm editor avoiding rigid streak anxiety. */
export function TytGoalSheet({ visible, goal, onClose, onSaveGoal }: TytGoalSheetProps) {
  return (
    <Sheet visible={visible} title="TYT Hedef ve Ritim" onClose={onClose}>
      {visible ? <GoalSheetBody goal={goal} onClose={onClose} onSaveGoal={onSaveGoal} /> : null}
    </Sheet>
  );
}

function GoalSheetBody({ goal, onClose, onSaveGoal }: Omit<TytGoalSheetProps, "visible">) {
  const [targetNet, setTargetNet] = useState(goal.targetNet);
  const [targetRank, setTargetRank] = useState(goal.targetRank);
  const [targetProgram, setTargetProgram] = useState(goal.targetProgram);
  const [weeklyDayGoal, setWeeklyDayGoal] = useState(goal.weeklyDayGoal);

  const handleSave = () => {
    onSaveGoal({
      targetNet,
      targetRank: targetRank.trim() || goal.targetRank,
      targetProgram: targetProgram.trim() || goal.targetProgram,
      weeklyDayGoal,
    });
    onClose();
  };

  return (
    <View style={styles.root}>
      <NumberStepper
        label="Hedef TYT Neti"
        value={targetNet}
        onChange={setTargetNet}
        unit="net"
        step={2}
        min={40}
        max={120}
        presets={[75, 85, 95, 105]}
      />

      <TextField label="Hedef Sıralama" value={targetRank} onChangeText={setTargetRank} placeholder="Örn. İlk 25.000" />

      <TextField
        label="Hedef Bölüm / Alan"
        value={targetProgram}
        onChangeText={setTargetProgram}
        placeholder="Örn. Mühendislik / Sayısal"
      />

      <View style={styles.rhythmSection}>
        <NumberStepper
          label="Haftalık Ritim Hedefi"
          value={weeklyDayGoal}
          onChange={setWeeklyDayGoal}
          unit="gün"
          step={1}
          min={3}
          max={7}
          hint="Ara verilen bir gün seriyi sıfırlamaz; haftalık toplam gün hedefine odaklanır."
        />
        <Text style={styles.calmNote}>
          Esnek ritim yaklaşımı: Haftada {weeklyDayGoal} aktif gün seni hedefine istikrarlı taşır.
        </Text>
      </View>

      <Button label="Hedefi Güncelle" onPress={handleSave} />
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  rhythmSection: { gap: 6 },
  calmNote: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep },
}));
