import { useState, type ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, ScrollView, Text, View } from "react-native";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { InlineStepper } from "@/components/ui/InlineStepper";
import {
  areaMeta,
  areaVisual,
  describeEntry,
  newId,
  uniqueFavorites,
  type Entry,
  type EntryArea,
  type EntryMode,
} from "@/features/test2/entryKit";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Test2 hikâye varyasyonlarının ortak parçaları: üç soru (Ne? · Ne kadar? · Ne zaman?), her birinin tek satırlık
 * yatay seçenek şeridi ve kayıt sonrası satır içi onay. Varyasyonlar yalnız bu parçaları farklı dizer.
 */

export type StoryDraft = { area: EntryArea; item: string; amount?: number };

export type StoryEntryProps = { onAdd: (entry: Entry) => void; onRemove: (id: string) => void };

export type WhenOption = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  mode: EntryMode;
  when?: string;
};

export const WHEN_OPTIONS: readonly WhenOption[] = [
  { key: "done", label: "Az önce yaptım", icon: "checkmark-done", mode: "log" },
  { key: "now", label: "Şimdi başlıyorum", icon: "play", mode: "plan", when: "Şimdi" },
  { key: "evening", label: "Bu akşam", icon: "moon-outline", mode: "plan", when: "Bugün 20:00" },
  { key: "tomorrow", label: "Yarın", icon: "sunny-outline", mode: "plan", when: "Yarın gün içinde" },
];

export const STORY_STEPS = ["Ne?", "Ne kadar?", "Ne zaman?"] as const;

export const whenLabel = (option: WhenOption) => (option.mode === "log" ? "Az önce" : (option.when ?? option.label));

export function buildEntry(draft: StoryDraft & { amount: number }, option: WhenOption): Entry {
  return {
    id: newId(),
    mode: option.mode,
    area: draft.area,
    item: draft.item,
    amount: draft.amount,
    unit: areaMeta(draft.area).unit,
    when: option.when,
  };
}

const doneMessage = (entry: Entry) =>
  `${entry.mode === "log" ? "Kaydedildi" : "Plana eklendi"} · ${describeEntry(entry)}`;

/**
 * Son eklenenin durumu: eklerken ve geri alırken ekran okuyucuya duyurur. Varyasyonlar `record` ile ekler,
 * `doneLine` ile onay satırını gösterir.
 */
export function useLastAdded({ onAdd, onRemove }: StoryEntryProps) {
  const [lastAdded, setLastAdded] = useState<Entry | null>(null);

  const record = (entry: Entry) => {
    onAdd(entry);
    setLastAdded(entry);
    AccessibilityInfo.announceForAccessibility(doneMessage(entry));
  };

  const undo = (entry: Entry) => {
    onRemove(entry.id);
    setLastAdded(null);
    AccessibilityInfo.announceForAccessibility("Geri alındı");
  };

  const doneLine = lastAdded ? <DoneLine entry={lastAdded} onUndo={() => undo(lastAdded)} /> : null;
  return { lastAdded, record, clear: () => setLastAdded(null), doneLine };
}

/**
 * Tek satırlık yatay seçenek şeridi; seçenek sayısı artsa da yükseklik sabit kalır. `wrap` ise satırlara sarar
 * (yatay kaydırılan bir kapsayıcının içinde iç içe kaydırma olmasın diye).
 */
export function ChoiceStrip({ children, wrap = false }: { children: ReactNode; wrap?: boolean }) {
  if (wrap) return <View style={styles.wrap}>{children}</View>;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.strip}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

type ChoiceProps<T> = { selected?: T; wrap?: boolean };

export function ItemChoices({
  selected,
  onSelect,
  wrap,
}: ChoiceProps<string> & { onSelect: (draft: StoryDraft) => void }) {
  return (
    <ChoiceStrip wrap={wrap}>
      {uniqueFavorites.map(item => (
        <Chip
          key={item.item}
          label={item.item}
          icon={areaVisual(item.area).icon}
          selected={item.item === selected}
          onPress={() => onSelect({ area: item.area, item: item.item })}
        />
      ))}
    </ChoiceStrip>
  );
}

const AMOUNT_STEP = 5;

/**
 * Hazır miktarlar + "Başka": son çip aynı satırı −/+, vazgeç ve onay düğmelerine çevirir; özel miktar ek yer
 * kaplamaz. Alan değişince özel değer sıfırlansın diye çağıran `key` olarak alanı vermeli.
 */
export function AmountChoices({
  area,
  selected,
  onSelect,
  wrap,
}: ChoiceProps<number> & { area: EntryArea; onSelect: (amount: number) => void }) {
  const meta = areaMeta(area);
  const [custom, setCustom] = useState<number | null>(null);

  if (custom !== null) {
    return (
      <View style={styles.customRow}>
        <IconButton icon="close" label="Hazır miktarlara dön" variant="plain" onPress={() => setCustom(null)} />
        <InlineStepper
          label="Miktar"
          display={`${custom} ${meta.unit}`}
          canDecrease={custom > AMOUNT_STEP}
          onDecrease={() => setCustom(Math.max(AMOUNT_STEP, custom - AMOUNT_STEP))}
          onIncrease={() => setCustom(custom + AMOUNT_STEP)}
        />
        <IconButton
          icon="checkmark"
          label={`${custom} ${meta.unit} seç`}
          variant="filled"
          onPress={() => {
            onSelect(custom);
            setCustom(null);
          }}
        />
      </View>
    );
  }

  return (
    <ChoiceStrip wrap={wrap}>
      {meta.presets.map(value => (
        <Chip
          key={value}
          label={`${value} ${meta.unit}`}
          selected={value === selected}
          onPress={() => onSelect(value)}
        />
      ))}
      <Chip
        label="Başka"
        icon="options-outline"
        onPress={() => setCustom(selected ?? meta.presets[1] ?? meta.presets[0])}
      />
    </ChoiceStrip>
  );
}

export function WhenChoices({
  selected,
  onSelect,
  wrap,
}: ChoiceProps<string> & { onSelect: (option: WhenOption) => void }) {
  return (
    <ChoiceStrip wrap={wrap}>
      {WHEN_OPTIONS.map(option => (
        <Chip
          key={option.key}
          label={option.label}
          icon={option.icon}
          selected={option.key === selected}
          onPress={() => onSelect(option)}
        />
      ))}
    </ChoiceStrip>
  );
}

/** Hikâye çubukları gibi ince ilerleme; şimdiki ve geçilen adımlar dolu. */
export function StoryBars({ step, total = STORY_STEPS.length }: { step: number; total?: number }) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Soru ${step + 1} / ${total}`}
      accessibilityValue={{ min: 1, max: total, now: step + 1 }}
      style={styles.bars}
    >
      {Array.from({ length: total }, (_, index) => (
        <View key={index} style={[styles.bar, index <= step && styles.barActive]} />
      ))}
    </View>
  );
}

/** Soru başlığı: ilk sorudan sonra geri düğmesi, sağda o ana kadar seçilenler. */
export function StoryHeader({ step, draft, onBack }: { step: number; draft: StoryDraft | null; onBack: () => void }) {
  const unit = draft ? areaMeta(draft.area).unit : "";
  return (
    <View style={styles.header}>
      {step > 0 ? <IconButton icon="chevron-back" label="Önceki soru" variant="plain" onPress={onBack} /> : null}
      <Text style={styles.question}>{STORY_STEPS[step]}</Text>
      {draft && step > 0 ? (
        <Text numberOfLines={1} style={styles.context}>
          {draft.item}
          {draft.amount && step > 1 ? ` · ${draft.amount} ${unit}` : ""}
        </Text>
      ) : null}
    </View>
  );
}

/** Kayıt sonrası tam ekran yerine tek satırlık onay: ne eklendiğini söyler, "Geri al" ile ekleneni kaldırır. */
export function DoneLine({ entry, onUndo }: { entry: Entry; onUndo: () => void }) {
  return (
    <View style={styles.done}>
      <View style={styles.doneIcon}>
        <Ionicons name="checkmark" size={16} color={mobileTheme.colors.onPrimary} />
      </View>
      <Text numberOfLines={1} style={styles.doneText}>
        {doneMessage(entry)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Geri al: ${describeEntry(entry)}`}
        onPress={onUndo}
        hitSlop={8}
        style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
      >
        <Text style={styles.undoText}>Geri al</Text>
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  strip: { gap: 8, paddingVertical: 4, paddingRight: 4 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingVertical: 4 },
  customRow: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: mobileTheme.touchTarget.min },
  bars: { flexDirection: "row", gap: 4 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: mobileTheme.colors.surfaceRaised },
  barActive: { backgroundColor: mobileTheme.colors.primary },
  header: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: mobileTheme.touchTarget.min },
  question: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  context: { ...mobileTheme.type.label, flex: 1, textAlign: "right", color: mobileTheme.colors.textMuted },
  done: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: mobileTheme.touchTarget.min },
  doneIcon: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.success,
  },
  doneText: { ...mobileTheme.type.label, flex: 1, color: mobileTheme.colors.text },
  undo: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 8 },
  undoText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.primary },
  pressed: { opacity: 0.7 },
}));
