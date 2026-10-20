import { useState } from "react";
import { Text, View } from "react-native";
import { addDaysToKey, buildDayFeed, instantOnLogicalDay } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { TimeStepper } from "@/components/ui/TimeStepper";
import { useDayActivities } from "@/features/activity/api";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";
import { roundedNow, unfinishedPlans } from "./dayRituals";

type StartDaySheetProps = {
  dateKey: string | null;
  onClose: () => void;
  onDone: (message: string) => void;
};

/** Güne başla: gerçek uyanış saati ve dünden kalan bitmemiş planlar (bugüne taşı / bırak). */
export function StartDaySheet({ dateKey, onClose, onDone }: StartDaySheetProps) {
  return (
    <Sheet visible={dateKey !== null} title="Güne başla" onClose={onClose}>
      {dateKey ? <StartDayBody key={dateKey} dateKey={dateKey} onDone={onDone} /> : null}
    </Sheet>
  );
}

function StartDayBody({ dateKey, onDone }: { dateKey: string; onDone: (message: string) => void }) {
  const yesterdayKey = addDaysToKey(dateKey, -1);
  const plan = useDayPlan(dateKey);
  const yesterday = useDayPlan(yesterdayKey);
  const yesterdayActivities = useDayActivities(yesterdayKey);
  // Geçmiş gün: her plan değerlendirilmiş sayılır (gün sonu).
  const leftovers = unfinishedPlans(buildDayFeed(yesterday?.activities ?? [], yesterdayActivities.data ?? [], 24 * 60));
  const [wakeMinutes, setWakeMinutes] = useState(roundedNow);
  const [moving, setMoving] = useState<ReadonlySet<string> | null>(null);
  // Varsayılan: dünden kalanların hepsi bugüne taşınır.
  const selected = moving ?? new Set(leftovers.map(item => item.block.id));

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setMoving(next);
  };

  const start = () => {
    const startedAt = instantOnLogicalDay(dateKey, wakeMinutes).toISOString();
    void planActions.setRituals(dateKey, { ...plan?.rituals, startedAt });
    const ids = [...selected];
    if (ids.length) void planActions.moveBlocks(yesterdayKey, dateKey, ids);
    onDone(ids.length ? `Güne başladın · ${ids.length} plan bugüne taşındı.` : "Güne başladın.");
  };

  return (
    <View style={styles.body}>
      <TimeStepper label="Uyanış" value={wakeMinutes} onChange={setWakeMinutes} step={5} />
      {leftovers.length > 0 ? (
        <View style={styles.field}>
          <Text style={styles.label}>Dünden kalanlar</Text>
          <Text style={styles.hint}>Seçili olanlar bugüne taşınır, diğerleri dünde kalır.</Text>
          <View style={styles.chips}>
            {leftovers.map(item => (
              <Chip
                key={item.block.id}
                label={item.block.title}
                icon={selected.has(item.block.id) ? "arrow-forward-circle" : "ellipse-outline"}
                selected={selected.has(item.block.id)}
                onPress={() => toggle(item.block.id)}
              />
            ))}
          </View>
        </View>
      ) : null}
      <Text style={styles.hint}>
        {plan?.activities.length
          ? `Bugün ${plan.activities.length} plan var.`
          : "Bugün için henüz plan yok; + ile ekleyebilirsin."}
      </Text>
      <Button label="Güne başla" onPress={start} />
    </View>
  );
}

const styles = themedStyles(() => ({
  body: { gap: 16 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
}));
