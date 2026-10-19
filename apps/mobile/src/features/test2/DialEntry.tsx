import { useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { AreaBadge, areaVisual, newId, uniqueFavorites as unique, type Entry } from "@/features/test2/entryKit";
import { mobileTheme, themedStyles } from "@/theme";

/** Cetvelde bir adımın genişliği (px); parmak bu kadar kayınca değer bir adım değişir. */
const STEP_PX = 16;
const TICKS = 25;

const FEELINGS = [
  { key: "easy", label: "Rahat", icon: "leaf-outline" },
  { key: "good", label: "İyi", icon: "thumbs-up-outline" },
  { key: "hard", label: "Zorlu", icon: "flame-outline" },
] as const;

/**
 * Tasarım D · Halkalar + cetvel (hikâye halkaları, kaydırmalı sayaç): üstte sık yapılanlar halka olarak, ortada
 * büyük sayı. Parmakla cetveli kaydırarak miktar seçilir; klavye açılmaz. İki gönder düğmesi var: "Yaptım"
 * ve "Planla" (mesajlaşmadaki "Gönder / Zamanla" gibi).
 */
export function DialEntry({ onAdd }: { onAdd: (entry: Entry) => void }) {
  const [selected, setSelected] = useState(0);
  const [value, setValue] = useState(unique[0].amount);
  const [feeling, setFeeling] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  /** Sürükleme başındaki parmak konumu ve değer; yalnız dokunma olaylarında okunur. */
  const drag = useRef<{ x: number; value: number } | null>(null);
  const item = unique[selected];
  const step = item.unit === "soru" ? 5 : item.unit === "sayfa" ? 1 : 5;

  const update = (next: number) => {
    setSent(null);
    setValue(Math.max(step, Math.min(next, step * 200)));
  };

  const pick = (index: number) => {
    setSelected(index);
    setValue(unique[index].amount);
    setSent(null);
  };

  const submit = (mode: Entry["mode"]) => {
    onAdd({ id: newId(), mode, area: item.area, item: item.item, amount: value, unit: item.unit, when: mode === "plan" ? "Bugün gün içinde" : undefined });
    setSent(mode === "log" ? "Kaydedildi" : "Plana eklendi");
    setFeeling(null);
  };

  const offset = -(((value / step) * STEP_PX) % (STEP_PX * 5));
  const visual = areaVisual(item.area);

  return (
    <View style={styles.stack}>
      <View style={styles.rings}>
        {unique.map((entry, index) => {
          const active = index === selected;
          return (
            <Pressable key={entry.item} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => pick(index)} style={styles.ringItem}>
              <View style={[styles.ring, active && { borderColor: areaVisual(entry.area).color }]}>
                <AreaBadge area={entry.area} size={44} />
              </View>
              <Text numberOfLines={1} style={[styles.ringLabel, active && styles.ringLabelActive]}>
                {entry.item}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.valueBox} accessible accessibilityLabel={`${item.item}: ${value} ${item.unit}`}>
        <Text style={[styles.value, { color: visual.color }]}>{value}</Text>
        <Text style={styles.unit}>{item.unit}</Text>
      </View>

      <View
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Dikey kaydırma cetveli elinden almasın.
        onResponderTerminationRequest={() => false}
        onResponderGrant={event => {
          drag.current = { x: event.nativeEvent.pageX, value };
        }}
        onResponderMove={event => {
          if (drag.current) update(drag.current.value + Math.round((event.nativeEvent.pageX - drag.current.x) / STEP_PX) * step);
        }}
        onResponderRelease={() => {
          drag.current = null;
        }}
        onResponderTerminate={() => {
          drag.current = null;
        }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`Miktar ${value} ${item.unit}. Sağa kaydır artır, sola kaydır azalt`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={event => update(value + (event.nativeEvent.actionName === "increment" ? step : -step))}
        style={styles.ruler}
      >
        <View style={[styles.ticks, { transform: [{ translateX: offset }] }]}>
          {Array.from({ length: TICKS }, (_, index) => (
            <View key={index} style={[styles.tick, index % 5 === 0 && styles.tickMajor]} />
          ))}
        </View>
        <View style={[styles.needle, { backgroundColor: visual.color }]} />
      </View>
      <Text style={styles.hint}>Cetveli parmağınla kaydır</Text>

      <View style={styles.feelings}>
        {FEELINGS.map(option => {
          const active = feeling === option.key;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFeeling(active ? null : option.key)}
              style={[styles.feeling, active && styles.feelingActive]}
            >
              <Ionicons name={option.icon} size={18} color={active ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textMuted} />
              <Text style={[styles.feelingText, active && styles.feelingTextActive]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Planla" onPress={() => submit("plan")} style={styles.planButton}>
          <Ionicons name="calendar-outline" size={22} color={mobileTheme.colors.primaryDeep} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => submit("log")} style={({ pressed }) => [styles.logButton, pressed && styles.pressed]}>
          <Ionicons name="checkmark" size={22} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.logText}>Yaptım</Text>
        </Pressable>
      </View>
      <Text accessibilityLiveRegion="polite" style={styles.status}>
        {sent ? `${sent} · ${item.item} · ${value} ${item.unit}` : " "}
      </Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 14 },
  rings: { flexDirection: "row", justifyContent: "space-between" },
  ringItem: { width: 60, alignItems: "center", gap: 4 },
  ring: { padding: 3, borderRadius: 20, borderWidth: 2.5, borderColor: "transparent" },
  ringLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  ringLabelActive: { color: mobileTheme.colors.text, fontWeight: "700" },
  valueBox: { flexDirection: "row", alignItems: "baseline", justifyContent: "center", gap: 8 },
  value: { fontSize: 64, lineHeight: 70, fontWeight: "800", fontVariant: ["tabular-nums"] },
  unit: { ...mobileTheme.type.heading, color: mobileTheme.colors.textMuted },
  ruler: { height: 56, justifyContent: "center", overflow: "hidden", borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surfaceRaised },
  ticks: { flexDirection: "row", alignItems: "center", gap: STEP_PX - 2, paddingLeft: 4, width: STEP_PX * TICKS * 2 },
  tick: { width: 2, height: 16, borderRadius: 1, backgroundColor: mobileTheme.colors.textMuted, opacity: 0.5 },
  tickMajor: { height: 30, opacity: 1 },
  needle: { position: "absolute", left: "50%", width: 4, height: 40, marginLeft: -2, borderRadius: 2 },
  hint: { ...mobileTheme.type.caption, textAlign: "center", color: mobileTheme.colors.textMuted },
  feelings: { flexDirection: "row", justifyContent: "center", gap: 8 },
  feeling: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  feelingActive: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  feelingText: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted },
  feelingTextActive: { color: mobileTheme.colors.primaryDeep },
  actions: { flexDirection: "row", gap: 10 },
  planButton: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  logButton: {
    flex: 1,
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primary,
  },
  pressed: { opacity: 0.85 },
  status: { ...mobileTheme.type.label, textAlign: "center", color: mobileTheme.colors.success },
  logText: { ...mobileTheme.type.heading, color: mobileTheme.colors.onPrimary },
}));
