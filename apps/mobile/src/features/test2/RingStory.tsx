import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Chip } from "@/components/ui/Chip";
import { areaMeta, areaVisual, favorites } from "@/features/test2/entryKit";
import {
  AmountChoices,
  buildEntry,
  useLastAdded,
  WHEN_OPTIONS,
  WhenChoices,
  type StoryDraft,
  type StoryEntryProps,
} from "@/features/test2/storyKit";
import { mobileTheme, themedStyles } from "@/theme";

type Picked = StoryDraft & { amount: number };

/**
 * Varyasyon · Halkalar: sık yaptıkların hikâye halkaları gibi tek sırada. Halkaya dokununca "Ne?" ve "Ne kadar?"
 * her zamanki değerle yanıtlanmış olur, yalnız "Ne zaman?" sorulur (2 dokunuş). Basılı tutmak her zamanki
 * miktarı "az önce yaptım" diye hemen kaydeder (ekran okuyucuda "Hemen kaydet" eylemi). Esin: Instagram
 * hikâye halkaları, kayıt uygulamalarındaki şablon ve tek dokunuş düğmeleri.
 */
export function RingStory(props: StoryEntryProps) {
  const [picked, setPicked] = useState<Picked | null>(null);
  const [editAmount, setEditAmount] = useState(false);
  const { lastAdded, record, clear, doneLine } = useLastAdded(props);

  const add = (draft: Picked, option = WHEN_OPTIONS[0]) => {
    record(buildEntry(draft, option));
    setPicked(null);
    setEditAmount(false);
  };

  return (
    <View style={styles.stack}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rings}>
        {favorites.map(item => {
          const visual = areaVisual(item.area);
          const selected = picked?.item === item.item;
          const draft = { area: item.area, item: item.item, amount: item.amount };
          return (
            <Pressable
              key={item.item}
              accessibilityRole="button"
              accessibilityLabel={`${item.item}, ${item.amount} ${item.unit}`}
              accessibilityHint="Basılı tutunca her zamanki miktarla hemen kaydedilir"
              accessibilityState={{ selected }}
              accessibilityActions={[{ name: "longpress", label: "Hemen kaydet" }]}
              onAccessibilityAction={event => {
                if (event.nativeEvent.actionName === "longpress") add(draft);
              }}
              onPress={() => {
                setPicked(selected ? null : draft);
                setEditAmount(false);
                clear();
              }}
              onLongPress={() => add(draft)}
              style={({ pressed }) => [styles.ringItem, pressed && styles.pressed]}
            >
              <View style={[styles.ring, { borderColor: visual.color }, selected && styles.ringSelected]}>
                <View style={[styles.ringInner, { backgroundColor: visual.tint }]}>
                  <Ionicons name={visual.icon} size={22} color={visual.color} />
                </View>
              </View>
              <Text numberOfLines={1} style={[styles.ringLabel, selected && styles.ringLabelSelected]}>
                {item.item}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {picked ? (
        <View style={styles.panel}>
          <View style={styles.pickedRow}>
            <Text numberOfLines={1} style={styles.pickedTitle}>
              {picked.item}
            </Text>
            <Chip
              label={`${picked.amount} ${areaMeta(picked.area).unit}`}
              icon="pencil"
              selected={editAmount}
              onPress={() => setEditAmount(value => !value)}
            />
          </View>
          {editAmount ? (
            <AmountChoices
              key={picked.area}
              area={picked.area}
              selected={picked.amount}
              onSelect={amount => {
                setPicked({ ...picked, amount });
                setEditAmount(false);
              }}
            />
          ) : (
            <WhenChoices onSelect={option => add(picked, option)} />
          )}
        </View>
      ) : lastAdded ? (
        doneLine
      ) : (
        <Text style={styles.hint}>Dokun: ne zaman olduğunu seç · Basılı tut: hemen kaydet</Text>
      )}
    </View>
  );
}

const RING = 56;

const styles = themedStyles(() => ({
  stack: { gap: 8 },
  rings: { gap: 12, paddingRight: 4 },
  ringItem: { width: RING + 12, alignItems: "center", gap: 4 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.96 }] },
  ring: { width: RING, height: RING, borderRadius: RING / 2, borderWidth: 2, padding: 3 },
  ringSelected: { borderWidth: 4, padding: 1 },
  ringInner: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: RING / 2 },
  ringLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  ringLabelSelected: { color: mobileTheme.colors.text },
  panel: { gap: 4 },
  pickedRow: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: mobileTheme.touchTarget.min },
  pickedTitle: { ...mobileTheme.type.heading, flex: 1, color: mobileTheme.colors.text },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
