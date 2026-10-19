import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { AreaBadge, areaMeta, areas, areaVisual, newId, type Entry, type EntryArea } from "@/features/test2/entryKit";
import { mobileTheme, themedStyles } from "@/theme";

type Block = { hour: number; area: EntryArea; item: string; minutes: number };

const initialBlocks: Block[] = [
  { hour: 9, area: "exams", item: "Türev", minutes: 60 },
  { hour: 18, area: "sports", item: "Koşu", minutes: 30 },
];

const DURATIONS = [30, 45, 60, 90] as const;
const FIRST_HOUR = 8;
const LAST_HOUR = 23;
const hh = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

/**
 * Tasarım E · Zaman çizelgesi (Structured / takvim uygulamaları): gün saat saat görünür; boş bir saate
 * dokununca o satırda küçük bir ekleyici açılır: alan + süre, iki dokunuş. Ne zaman sorusu ayrıca sorulmaz.
 */
export function TimelinePlanEntry({ onAdd }: { onAdd: (entry: Entry) => void }) {
  const [blocks, setBlocks] = useState(initialBlocks);
  const [open, setOpen] = useState<number | null>(null);
  const [area, setArea] = useState<EntryArea>("library");
  const [minutes, setMinutes] = useState<number>(30);
  const nowHour = new Date().getHours();

  const add = (hour: number) => {
    const meta = areaMeta(area);
    const item = meta.items[0];
    setBlocks(previous => [...previous, { hour, area, item, minutes }]);
    onAdd({ id: newId(), mode: "plan", area, item, amount: minutes, unit: "dk", when: `Bugün ${hh(hour)}` });
    setOpen(null);
  };

  return (
    <View style={styles.timeline}>
      {Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, index) => {
        const hour = FIRST_HOUR + index;
        const block = blocks.find(item => item.hour === hour);
        const past = hour < nowHour;
        const isOpen = open === hour;
        return (
          <View key={hour}>
            <View style={styles.row}>
              <Text style={[styles.hour, past && styles.past]}>{hh(hour)}</Text>
              {block ? (
                <View style={[styles.block, { backgroundColor: areaVisual(block.area).tint, borderLeftColor: areaVisual(block.area).color }]}>
                  <AreaBadge area={block.area} size={28} />
                  <Text style={styles.blockText}>
                    {block.item} · {block.minutes} dk
                  </Text>
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${hh(hour)} saatine plan ekle`}
                  accessibilityState={{ expanded: isOpen, disabled: past }}
                  disabled={past}
                  onPress={() => setOpen(isOpen ? null : hour)}
                  style={[styles.slot, isOpen && styles.slotOpen, past && styles.slotPast]}
                >
                  {isOpen ? null : <Ionicons name="add" size={18} color={mobileTheme.colors.textMuted} />}
                </Pressable>
              )}
              {hour === nowHour ? <View style={styles.now} /> : null}
            </View>

            {isOpen ? (
              <View style={styles.composer}>
                <View style={styles.areaRow}>
                  {areas.map(option => {
                    const active = option.key === area;
                    return (
                      <Pressable
                        key={option.key}
                        accessibilityRole="radio"
                        accessibilityLabel={option.label}
                        accessibilityState={{ selected: active }}
                        onPress={() => setArea(option.key)}
                        hitSlop={2}
                        style={[styles.areaOption, active && { borderColor: areaVisual(option.key).color }]}
                      >
                        <AreaBadge area={option.key} size={36} />
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.durations}>
                  {DURATIONS.map(value => (
                    <Pressable
                      key={value}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: minutes === value }}
                      onPress={() => setMinutes(value)}
                      style={[styles.duration, minutes === value && styles.durationActive]}
                    >
                      <Text style={[styles.durationText, minutes === value && styles.durationTextActive]}>{value} dk</Text>
                    </Pressable>
                  ))}
                </View>
                <Pressable accessibilityRole="button" onPress={() => add(hour)} style={styles.addButton}>
                  <Text style={styles.addText}>
                    {hh(hour)} · {areaMeta(area).label} · {minutes} dk ekle
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  timeline: { gap: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52 },
  hour: { ...mobileTheme.type.label, width: 48, fontVariant: ["tabular-nums"], color: mobileTheme.colors.textSecondary },
  past: { color: mobileTheme.colors.textMuted, opacity: 0.6 },
  slot: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
  },
  slotPast: { opacity: 0.4 },
  slotOpen: { borderStyle: "solid", borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  block: { flex: 1, minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 10, borderRadius: mobileTheme.radius.sm, borderLeftWidth: 4 },
  blockText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  now: { position: "absolute", left: 52, right: 0, top: 0, height: 2, backgroundColor: mobileTheme.colors.danger },
  composer: { gap: 10, marginLeft: 58, marginBottom: 6, padding: 12, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surfaceRaised },
  areaRow: { flexDirection: "row", justifyContent: "space-between" },
  areaOption: { padding: 3, borderRadius: 16, borderWidth: 2, borderColor: "transparent" },
  durations: { flexDirection: "row", gap: 6 },
  duration: { flex: 1, minHeight: mobileTheme.touchTarget.min, alignItems: "center", justifyContent: "center", borderRadius: mobileTheme.radius.sm, backgroundColor: mobileTheme.colors.surface },
  durationActive: { backgroundColor: mobileTheme.colors.primary },
  durationText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  durationTextActive: { color: mobileTheme.colors.onPrimary },
  addButton: { minHeight: mobileTheme.touchTarget.min, alignItems: "center", justifyContent: "center", borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.primary },
  addText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary },
}));
