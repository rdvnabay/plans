import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { SegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { AreaBadge, favorites, newId, type Entry, type EntryMode } from "@/features/test2/entryKit";
import { mobileTheme, themedStyles } from "@/theme";

const MODES: readonly { value: EntryMode; label: string }[] = [
  { value: "log", label: "Yaptım" },
  { value: "plan", label: "Planla" },
];

type OneTapEntryProps = { onAdd: (entry: Entry) => void; onRemove: (id: string) => void };

/**
 * Tasarım C · Tek dokunuş (beğeni düğmesi / kısayollar): sık yapılanlar döşeme olarak durur; dokunmak
 * kaydeder, altta "Geri al" çıkar. Basılı tutmak miktarı açar. En hızlı yol, form yok.
 */
export function OneTapEntry({ onAdd, onRemove }: OneTapEntryProps) {
  const [mode, setMode] = useState<EntryMode>("log");
  const [amounts, setAmounts] = useState(() => favorites.map(item => item.amount));
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [editing, setEditing] = useState<number | null>(null);
  const [toast, setToast] = useState<{ id: string; index: number; message: string } | null>(null);

  const tap = (index: number) => {
    const item = favorites[index];
    const id = newId();
    onAdd({ id, mode, area: item.area, item: item.item, amount: amounts[index], unit: item.unit, when: mode === "plan" ? "Bugün gün içinde" : undefined });
    setCounts(previous => ({ ...previous, [index]: (previous[index] ?? 0) + 1 }));
    setToast({ id, index, message: `${item.item} · ${amounts[index]} ${item.unit} ${mode === "log" ? "kaydedildi" : "plana eklendi"}` });
  };

  const undo = () => {
    if (!toast) return;
    onRemove(toast.id);
    setCounts(previous => ({ ...previous, [toast.index]: Math.max((previous[toast.index] ?? 1) - 1, 0) }));
    setToast(null);
  };

  const step = (index: number, direction: 1 | -1) => {
    const delta = favorites[index].unit === "soru" ? 10 : 5;
    setAmounts(previous => previous.map((value, i) => (i === index ? Math.max(delta, value + direction * delta) : value)));
  };

  return (
    <View style={styles.stack}>
      <SegmentedControl options={MODES} value={mode} onChange={setMode} />
      <View style={styles.grid}>
        {favorites.map((item, index) => {
          const count = counts[index] ?? 0;
          const isEditing = editing === index;
          return (
            <Pressable
              key={`${item.item}-${index}`}
              accessibilityRole="button"
              accessibilityLabel={`${item.item}, ${amounts[index]} ${item.unit}. Dokun: ${mode === "log" ? "kaydet" : "planla"}. Basılı tut: miktarı değiştir`}
              onPress={() => (isEditing ? setEditing(null) : tap(index))}
              onLongPress={() => setEditing(index)}
              accessibilityActions={[
                { name: "increment", label: "Miktarı artır" },
                { name: "decrement", label: "Miktarı azalt" },
              ]}
              onAccessibilityAction={event => step(index, event.nativeEvent.actionName === "increment" ? 1 : -1)}
              style={({ pressed }) => [styles.tile, count > 0 && styles.tileDone, pressed && styles.pressed]}
            >
              <View style={styles.tileTop}>
                <AreaBadge area={item.area} size={36} />
                {count > 0 ? (
                  <View style={styles.count}>
                    <Ionicons name="checkmark" size={12} color={mobileTheme.colors.onPrimary} />
                    <Text style={styles.countText}>{count}</Text>
                  </View>
                ) : null}
              </View>
              <Text numberOfLines={1} style={styles.tileTitle}>
                {item.item}
              </Text>
              {isEditing ? (
                <View style={styles.stepper}>
                  <IconButton icon="remove" label="Azalt" variant="plain" onPress={() => step(index, -1)} />
                  <Text style={styles.stepValue}>{amounts[index]}</Text>
                  <IconButton icon="add" label="Artır" variant="plain" onPress={() => step(index, 1)} />
                </View>
              ) : (
                <Text style={styles.tileMeta}>
                  {amounts[index]} {item.unit}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.hint}>Dokun: {mode === "log" ? "kaydet" : "bugüne planla"} · Basılı tut: miktarı değiştir</Text>
      {toast ? (
        <View style={styles.toast} accessibilityLiveRegion="polite">
          <Text numberOfLines={1} style={styles.toastText}>
            {toast.message}
          </Text>
          <Pressable accessibilityRole="button" onPress={undo} style={styles.toastAction}>
            <Text style={styles.toastActionText}>Geri al</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 120,
    gap: 6,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  tileDone: { borderColor: mobileTheme.colors.success },
  pressed: { transform: [{ scale: 0.96 }] },
  tileTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  count: { flexDirection: "row", alignItems: "center", gap: 2, paddingHorizontal: 8, paddingVertical: 2, borderRadius: mobileTheme.radius.full, backgroundColor: mobileTheme.colors.success },
  countText: { ...mobileTheme.type.caption, color: mobileTheme.colors.onPrimary },
  tileTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  tileMeta: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted },
  stepper: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginHorizontal: -10 },
  stepValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  hint: { ...mobileTheme.type.caption, textAlign: "center", color: mobileTheme.colors.textMuted },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 16,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  toastText: { ...mobileTheme.type.label, flex: 1, color: mobileTheme.colors.onPrimary },
  toastAction: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 16 },
  toastActionText: { ...mobileTheme.type.label, fontWeight: "800", textDecorationLine: "underline", color: mobileTheme.colors.onPrimary },
}));
