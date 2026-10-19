import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { AreaBadge, areaMeta, describeEntry, newId, uniqueFavorites as unique, type Entry, type EntryArea } from "@/features/test2/entryKit";
import { mobileTheme, themedStyles } from "@/theme";

type Draft = { area: EntryArea; item: string; amount?: number };

const WHEN = [
  { label: "Az önce yaptım", icon: "checkmark-done", mode: "log" },
  { label: "Şimdi başlıyorum", icon: "play", mode: "plan", when: "Şimdi" },
  { label: "Bu akşam", icon: "moon-outline", mode: "plan", when: "Bugün 20:00" },
  { label: "Yarın", icon: "sunny-outline", mode: "plan", when: "Yarın gün içinde" },
] as const;

const STEP_TITLES = ["Ne?", "Ne kadar?", "Ne zaman?"] as const;

/**
 * Tasarım B · Hikâye adımları (Instagram hikâyeleri): her ekranda tek soru ve büyük döşemeler; dokununca
 * kendiliğinden sonraki adıma geçer. Üstte hikâye çubukları gibi ilerleme. 3 dokunuşta kayıt ya da plan.
 */
export function StoryStepsEntry({ onAdd }: { onAdd: (entry: Entry) => void }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [done, setDone] = useState<Entry | null>(null);

  const restart = () => {
    setStep(0);
    setDraft(null);
    setDone(null);
  };

  if (done) {
    return (
      <View style={styles.doneBox} accessibilityLiveRegion="polite">
        <View style={styles.doneIcon}>
          <Ionicons name="checkmark" size={40} color={mobileTheme.colors.onPrimary} />
        </View>
        <Text style={styles.doneTitle}>{done.mode === "log" ? "Kaydedildi" : "Plana eklendi"}</Text>
        <Text style={styles.doneText}>
          {describeEntry(done)}
          {done.when ? ` · ${done.when}` : ""}
        </Text>
        <Pressable accessibilityRole="button" onPress={restart} style={styles.again}>
          <Text style={styles.againText}>Bir tane daha</Text>
        </Pressable>
      </View>
    );
  }

  const meta = draft ? areaMeta(draft.area) : null;

  return (
    <View style={styles.stack}>
      <View style={styles.bars}>
        {STEP_TITLES.map((title, index) => (
          <View key={title} style={[styles.bar, index <= step && styles.barActive]} />
        ))}
      </View>
      <View style={styles.headerRow}>
        {step > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={() => setStep(value => value - 1)} style={styles.back}>
            <Ionicons name="chevron-back" size={24} color={mobileTheme.colors.text} />
          </Pressable>
        ) : null}
        <Text style={styles.question}>{STEP_TITLES[step]}</Text>
        {draft && step > 0 ? (
          <Text numberOfLines={1} style={styles.context}>
            {draft.item}
            {draft.amount && step > 1 ? ` · ${draft.amount} ${meta?.unit}` : ""}
          </Text>
        ) : null}
      </View>

      {step === 0 ? (
        <View style={styles.grid}>
          {unique.map(item => (
            <Pressable
              key={item.item}
              accessibilityRole="button"
              onPress={() => {
                setDraft({ area: item.area, item: item.item });
                setStep(1);
              }}
              style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
            >
              <AreaBadge area={item.area} size={44} />
              <Text numberOfLines={1} style={styles.tileText}>
                {item.item}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : step === 1 && meta ? (
        <View style={styles.grid}>
          {meta.presets.map(value => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={`${value} ${meta.unit}`}
              onPress={() => {
                setDraft(previous => (previous ? { ...previous, amount: value } : previous));
                setStep(2);
              }}
              style={({ pressed }) => [styles.tile, styles.amountTile, pressed && styles.pressed]}
            >
              <Text style={styles.amount}>{value}</Text>
              <Text style={styles.unit}>{meta.unit}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.list}>
          {WHEN.map(option => (
            <Pressable
              key={option.label}
              accessibilityRole="button"
              onPress={() => {
                if (!draft?.amount || !meta) return;
                const entry: Entry = {
                  id: newId(),
                  mode: option.mode,
                  area: draft.area,
                  item: draft.item,
                  amount: draft.amount,
                  unit: meta.unit,
                  when: "when" in option ? option.when : undefined,
                };
                onAdd(entry);
                setDone(entry);
              }}
              style={({ pressed }) => [styles.whenRow, option.mode === "log" && styles.whenPrimary, pressed && styles.pressed]}
            >
              <Ionicons name={option.icon} size={22} color={option.mode === "log" ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep} />
              <Text style={[styles.whenText, option.mode === "log" && styles.whenTextPrimary]}>{option.label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 14 },
  bars: { flexDirection: "row", gap: 4 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: mobileTheme.colors.surfaceRaised },
  barActive: { backgroundColor: mobileTheme.colors.primary },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: mobileTheme.touchTarget.min },
  back: { width: mobileTheme.touchTarget.min, height: mobileTheme.touchTarget.min, marginLeft: -12, alignItems: "center", justifyContent: "center" },
  question: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  context: { ...mobileTheme.type.label, flex: 1, textAlign: "right", color: mobileTheme.colors.textMuted },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  amountTile: { gap: 0 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  tileText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  amount: { fontSize: 36, lineHeight: 42, fontWeight: "800", color: mobileTheme.colors.text },
  unit: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted },
  list: { gap: 10 },
  whenRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 60,
    paddingHorizontal: 18,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  whenPrimary: { backgroundColor: mobileTheme.colors.primary },
  whenText: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  whenTextPrimary: { color: mobileTheme.colors.onPrimary },
  doneBox: { alignItems: "center", gap: 8, paddingVertical: 24 },
  doneIcon: { width: 76, height: 76, alignItems: "center", justifyContent: "center", borderRadius: 38, backgroundColor: mobileTheme.colors.success },
  doneTitle: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  doneText: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  again: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 20 },
  againText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.primary },
}));
