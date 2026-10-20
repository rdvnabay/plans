import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { IconButton } from "@/components/ui/IconButton";
import { areaMeta, favorites } from "@/features/test2/entryKit";
import {
  AmountChoices,
  buildEntry,
  ItemChoices,
  useLastAdded,
  WHEN_OPTIONS,
  WhenChoices,
  whenLabel,
  type StoryDraft,
  type StoryEntryProps,
  type WhenOption,
} from "@/features/test2/storyKit";
import { mobileTheme, themedStyles } from "@/theme";

type Slot = "item" | "amount" | "when";

const first = favorites[0];

/**
 * Varyasyon · Cümle: hikâyenin üç sorusu tek cümlede boşluk olarak durur ("Sapiens · 20 sayfa · Az önce") ve son
 * girilenle dolu gelir. Aynısıysa tek dokunuşla kaydedilir; bir boşluğa dokununca yalnız onun şeridi açılır.
 * Esin: arama çubuklarındaki Nereye/Ne zaman/Kim hapları, kayıt uygulamalarındaki şablon düğmeleri.
 */
export function SentenceStory(props: StoryEntryProps) {
  const [draft, setDraft] = useState<StoryDraft & { amount: number }>({
    area: first.area,
    item: first.item,
    amount: first.amount,
  });
  const [when, setWhen] = useState<WhenOption>(WHEN_OPTIONS[0]);
  const [open, setOpen] = useState<Slot | null>(null);
  const { record, clear, doneLine } = useLastAdded(props);
  const unit = areaMeta(draft.area).unit;

  const slots: readonly { key: Slot; label: string; value: string }[] = [
    { key: "item", label: "Ne", value: draft.item },
    { key: "amount", label: "Ne kadar", value: `${draft.amount} ${unit}` },
    { key: "when", label: "Ne zaman", value: whenLabel(when) },
  ];

  const pick = (next: Partial<StoryDraft> & { amount?: number }) => {
    setDraft(previous => ({ ...previous, ...next, amount: next.amount ?? previous.amount }));
    clear();
    setOpen(null);
  };

  return (
    <View style={styles.stack}>
      <View style={styles.sentence}>
        {slots.map(slot => (
          <Pressable
            key={slot.key}
            accessibilityRole="button"
            accessibilityLabel={`${slot.label}: ${slot.value}, değiştir`}
            accessibilityState={{ expanded: open === slot.key }}
            onPress={() => setOpen(value => (value === slot.key ? null : slot.key))}
            style={({ pressed }) => [styles.slot, open === slot.key && styles.slotOpen, pressed && styles.pressed]}
          >
            <Text numberOfLines={1} style={styles.slotText}>
              {slot.value}
            </Text>
            <Ionicons
              name={open === slot.key ? "chevron-up" : "chevron-down"}
              size={14}
              color={mobileTheme.colors.textMuted}
            />
          </Pressable>
        ))}
        <View style={styles.save}>
          <IconButton
            icon={when.mode === "log" ? "checkmark" : "calendar-outline"}
            label={when.mode === "log" ? "Kaydet" : "Plana ekle"}
            variant="filled"
            onPress={() => {
              record(buildEntry(draft, when));
              setOpen(null);
            }}
          />
        </View>
      </View>

      {open === "item" ? (
        <ItemChoices
          selected={draft.item}
          onSelect={next =>
            pick({
              ...next,
              amount: favorites.find(item => item.item === next.item)?.amount ?? areaMeta(next.area).presets[1],
            })
          }
        />
      ) : open === "amount" ? (
        <AmountChoices
          key={draft.area}
          area={draft.area}
          selected={draft.amount}
          onSelect={amount => pick({ amount })}
        />
      ) : open === "when" ? (
        <WhenChoices
          selected={when.key}
          onSelect={option => {
            setWhen(option);
            clear();
            setOpen(null);
          }}
        />
      ) : (
        doneLine
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 8 },
  sentence: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  slot: {
    minHeight: mobileTheme.touchTarget.min,
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderBottomWidth: 2,
    borderBottomColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  slotOpen: { backgroundColor: mobileTheme.colors.primarySoft },
  slotText: { ...mobileTheme.type.bodyStrong, flexShrink: 1, color: mobileTheme.colors.text },
  pressed: { opacity: 0.7 },
  save: { marginLeft: "auto" },
}));
