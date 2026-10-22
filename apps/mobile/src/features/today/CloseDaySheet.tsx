import { useState } from "react";
import { Text, View } from "react-native";
import {
  addDaysToKey,
  formatDuration,
  instantOnLogicalDay,
  MAX_DAY_NOTE_LENGTH,
  summarizeDayActivities,
  type DayActivity,
  type DayFeed,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { TextField } from "@/components/ui/TextField";
import { TimeStepper } from "@/components/ui/TimeStepper";
import { metaFor } from "@/features/activity/ActivityRow";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";
import { MOODS, roundedNow, unfinishedPlans } from "./dayRituals";

export type CloseDayTarget = { dateKey: string; feed: DayFeed; activities: readonly DayActivity[] };

type CloseDaySheetProps = {
  target: CloseDayTarget | null;
  onClose: () => void;
  onDone: (message: string) => void;
  onPlanTomorrow: (dateKey: string) => void;
};

/** Günü kapat: özet, bitmeyen planlar (yarına taşı / bırak), ruh hali + not, yatış saati. Kapalı gün yeniden düzenlenebilir. */
export function CloseDaySheet({ target, onClose, onDone, onPlanTomorrow }: CloseDaySheetProps) {
  return (
    <Sheet visible={target !== null} title="Günü kapat" onClose={onClose}>
      {target ? (
        <CloseDayBody key={target.dateKey} target={target} onDone={onDone} onPlanTomorrow={onPlanTomorrow} />
      ) : null}
    </Sheet>
  );
}

function CloseDayBody({
  target,
  onDone,
  onPlanTomorrow,
}: {
  target: CloseDayTarget;
  onDone: (message: string) => void;
  onPlanTomorrow: (dateKey: string) => void;
}) {
  const { dateKey, feed, activities } = target;
  const plan = useDayPlan(dateKey);
  const rituals = plan?.rituals;
  const leftovers = unfinishedPlans(feed);
  const byModule = summarizeDayActivities(activities).byModule;
  const [bedMinutes, setBedMinutes] = useState(roundedNow);
  const [mood, setMood] = useState<number | undefined>(rituals?.mood);
  const [note, setNote] = useState(rituals?.note ?? "");
  const [moving, setMoving] = useState<ReadonlySet<string> | null>(null);
  const [saving, setSaving] = useState(false);
  // Varsayılan: bitmeyenlerin hepsi yarına taşınır.
  const selected = moving ?? new Set(leftovers.map(item => item.block.id));
  const awake = rituals?.startedAt
    ? Math.round((instantOnLogicalDay(dateKey, bedMinutes).getTime() - Date.parse(rituals.startedAt)) / 60_000)
    : null;

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setMoving(next);
  };

  const close = async (openTomorrow = false) => {
    if (saving) return;
    setSaving(true);
    const closedAt = instantOnLogicalDay(dateKey, bedMinutes).toISOString();
    const trimmed = note.trim();
    try {
      await planActions.setRituals(dateKey, {
        ...(rituals?.startedAt && Date.parse(rituals.startedAt) <= Date.parse(closedAt)
          ? { startedAt: rituals.startedAt }
          : {}),
        closedAt,
        ...(mood ? { mood } : {}),
        ...(trimmed ? { note: trimmed } : {}),
      });
      const ids = [...selected];
      if (ids.length) await planActions.moveBlocks(dateKey, addDaysToKey(dateKey, 1), ids);
      onDone(ids.length ? `Gün kapandı · ${ids.length} plan yarına taşındı.` : "Gün kapandı. İyi dinlenmeler.");
      if (openTomorrow) onPlanTomorrow(dateKey);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.body}>
      <View style={styles.summary} accessible accessibilityLabel={summaryLabel(feed, awake)}>
        <SummaryItem
          label="Plan"
          value={feed.summary.plans ? `${feed.summary.completedPlans}/${feed.summary.plans}` : "—"}
        />
        <SummaryItem label="Ekstra" value={String(feed.summary.extras)} />
        <SummaryItem
          label="Kayıt"
          value={feed.summary.loggedMinutes ? formatDuration(feed.summary.loggedMinutes) : "—"}
        />
        {awake !== null && awake > 0 ? <SummaryItem label="Uyanık" value={formatDuration(awake)} /> : null}
      </View>
      {byModule.length > 1 ? (
        <Text style={styles.hint}>
          {byModule.map(total => `${metaFor(total.module).name} ${formatDuration(total.minutes)}`).join(" · ")}
        </Text>
      ) : null}

      {leftovers.length > 0 ? (
        <View style={styles.field}>
          <Text style={styles.label}>Bitmeyenler</Text>
          <Text style={styles.hint}>Seçili olanlar yarına taşınır, diğerleri bugünde kalır.</Text>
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

      <View style={styles.field}>
        <Text style={styles.label}>Gün nasıldı?</Text>
        <View style={styles.chips}>
          {MOODS.map(item => (
            <Chip
              key={item.value}
              label={item.label}
              selected={mood === item.value}
              onPress={() => setMood(mood === item.value ? undefined : item.value)}
            />
          ))}
        </View>
      </View>
      <TextField
        label="Kısa not (isteğe bağlı)"
        value={note}
        onChangeText={setNote}
        placeholder="Bugünden aklında kalan"
        multiline
        maxLength={MAX_DAY_NOTE_LENGTH}
      />
      <TimeStepper label="Yatış" value={bedMinutes} onChange={setBedMinutes} step={5} />
      <Button label={rituals?.closedAt ? "Kaydet" : "Günü kapat"} onPress={() => void close()} disabled={saving} />
      <Button label="Yarını şimdi planla" variant="secondary" onPress={() => void close(true)} disabled={saving} />
    </View>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function summaryLabel(feed: DayFeed, awake: number | null): string {
  const parts = [
    feed.summary.plans ? `${feed.summary.plans} plandan ${feed.summary.completedPlans} tamamlandı` : "Plan yok",
    `${feed.summary.extras} ekstra kayıt`,
    feed.summary.loggedMinutes ? `${formatDuration(feed.summary.loggedMinutes)} kayıt` : "",
    awake && awake > 0 ? `${formatDuration(awake)} uyanık` : "",
  ];
  return parts.filter(Boolean).join(", ");
}

const styles = themedStyles(() => ({
  body: { gap: 16 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  summary: { flexDirection: "row", gap: 8 },
  summaryItem: {
    flex: 1,
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  summaryValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  summaryLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
