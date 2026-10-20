import { useState, type ComponentType } from "react";
import { Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Chip } from "@/components/ui/Chip";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AccordionStory } from "@/features/test2/AccordionStory";
import { EntryList, type Entry } from "@/features/test2/entryKit";
import { RingStory } from "@/features/test2/RingStory";
import { SentenceStory } from "@/features/test2/SentenceStory";
import type { StoryEntryProps } from "@/features/test2/storyKit";
import { StoryStepsEntry } from "@/features/test2/StoryStepsEntry";
import { SwipeStory } from "@/features/test2/SwipeStory";
import { mobileTheme, themedStyles } from "@/theme";

type DesignKey = "story" | "sentence" | "accordion" | "swipe" | "rings";

type Design = {
  key: DesignKey;
  label: string;
  summary: string;
  inspiration: string;
  Component: ComponentType<StoryEntryProps>;
};

const designs: readonly Design[] = [
  {
    key: "story",
    Component: StoryStepsEntry,
    label: "Hikâye",
    summary: "Her adımda tek soru, seçenekler tek satırda. Kayıttan sonra hemen sıradaki; Geri al satırda.",
    inspiration: "Instagram hikâyeleri",
  },
  {
    key: "sentence",
    Component: SentenceStory,
    label: "Cümle",
    summary: "Üç soru tek cümlede, son girilenle dolu. Aynısıysa tek dokunuş; boşluğa dokun, değiştir.",
    inspiration: "Arama çubuğundaki Nereye/Ne zaman hapları, şablon düğmeleri",
  },
  {
    key: "accordion",
    Component: AccordionStory,
    label: "Akordeon",
    summary: "Sorular alt alta; yanıtlanan tek satıra kapanır, sıradaki açılır. Seçtiklerin hep görünür.",
    inspiration: "Aşamalı açılım, ödeme adımı kartları",
  },
  {
    key: "swipe",
    Component: SwipeStory,
    label: "Kaydırmalı",
    summary: "Her soru bir sayfa; seçince kayar, sağa kaydırınca önceki soruya döner.",
    inspiration: "Hikâye ve tanıtım ekranlarında sayfa sayfa ilerleme",
  },
  {
    key: "rings",
    Component: RingStory,
    label: "Halkalar",
    summary: "Sık yaptıkların halka halka. Dokun, yalnız zamanı seç; basılı tut, hemen kaydet.",
    inspiration: "Instagram hikâye halkaları, tek dokunuş kayıt düğmeleri",
  },
];

/**
 * Hikâye usulü (adım adım, her adımda tek soru) plan ve kayıt girişinin kompakt varyasyonları. Backend'e
 * bağlanmaz; eklenenler yalnız bu ekranda, altta tek listede görünür ki varyasyonlar aynı sonuçla karşılaştırılsın.
 */
export function Test2Screen() {
  const [design, setDesign] = useState<DesignKey>("story");
  const [entries, setEntries] = useState<Entry[]>([]);
  const current = designs.find(item => item.key === design) ?? designs[0];
  const add = (entry: Entry) => setEntries(previous => [entry, ...previous].slice(0, 8));
  const remove = (id: string) => setEntries(previous => previous.filter(entry => entry.id !== id));

  return (
    <Screen>
      <ScreenHeader title="Test2" subtitle="Hikâye usulü giriş · 5 varyasyon" />
      <View style={styles.picker}>
        {designs.map(item => (
          <Chip key={item.key} label={item.label} selected={item.key === design} onPress={() => setDesign(item.key)} />
        ))}
      </View>
      <View style={styles.intro}>
        <Text style={styles.summary}>{current.summary}</Text>
        <Text style={styles.inspiration}>Esin: {current.inspiration}</Text>
      </View>

      <View style={styles.stage}>
        <current.Component onAdd={add} onRemove={remove} />
      </View>

      <SectionHeader title="Eklenenler" />
      <EntryList entries={entries} />
    </Screen>
  );
}

const styles = themedStyles(() => ({
  picker: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  intro: { gap: 2 },
  summary: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  inspiration: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  stage: {
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
}));
