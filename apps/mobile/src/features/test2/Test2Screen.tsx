import { useState } from "react";
import { Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Chip } from "@/components/ui/Chip";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ChatEntry } from "@/features/test2/ChatEntry";
import { DialEntry } from "@/features/test2/DialEntry";
import { EntryList, type Entry } from "@/features/test2/entryKit";
import { OneTapEntry } from "@/features/test2/OneTapEntry";
import { SmartLineEntry } from "@/features/test2/SmartLineEntry";
import { StoryStepsEntry } from "@/features/test2/StoryStepsEntry";
import { TimelinePlanEntry } from "@/features/test2/TimelinePlanEntry";
import { mobileTheme, themedStyles } from "@/theme";

type DesignKey = "line" | "story" | "tap" | "dial" | "timeline" | "chat";

const designs: readonly { key: DesignKey; label: string; summary: string; inspiration: string }[] = [
  { key: "line", label: "A · Akıllı satır", summary: "Tek satır yaz, uygulama alanı, miktarı ve zamanı kendisi ayıklasın.", inspiration: "Todoist hızlı ekle, mesaj yazma" },
  { key: "story", label: "B · Hikâye", summary: "Her ekranda tek soru, büyük döşemeler; 3 dokunuşta biter.", inspiration: "Instagram hikâyeleri" },
  { key: "tap", label: "C · Tek dokunuş", summary: "Sık yaptıkların döşemede; dokun, kaydedilsin. Basılı tut, miktarı değiştir.", inspiration: "Beğeni düğmesi, kısayollar" },
  { key: "dial", label: "D · Cetvel", summary: "Halkadan seç, cetveli kaydırarak miktarı ayarla; Yaptım ya da Planla.", inspiration: "Hikâye halkaları, emoji kaydırıcı" },
  { key: "timeline", label: "E · Zaman çizelgesi", summary: "Plan için: boş saate dokun, alan ve süreyi seç.", inspiration: "Structured, takvim uygulamaları" },
  { key: "chat", label: "F · Sohbet", summary: "Uygulama sorar, hazır yanıtlara dokunarak cevaplarsın.", inspiration: "Mesajlaşmadaki hazır yanıtlar" },
];

/**
 * Plan ve kayıt girişi için farklı arayüz denemeleri. Backend'e bağlanmaz; eklenenler yalnız bu ekranda,
 * altta tek listede görünür ki denemeler aynı sonuçla karşılaştırılabilsin.
 */
export function Test2Screen() {
  const [design, setDesign] = useState<DesignKey>("line");
  const [entries, setEntries] = useState<Entry[]>([]);
  const current = designs.find(item => item.key === design) ?? designs[0];
  const add = (entry: Entry) => setEntries(previous => [entry, ...previous].slice(0, 8));
  const remove = (id: string) => setEntries(previous => previous.filter(entry => entry.id !== id));

  return (
    <Screen>
      <ScreenHeader title="Test2" subtitle="Plan ve kayıt girişi · 6 farklı arayüz" />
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
        {design === "line" ? (
          <SmartLineEntry onAdd={add} />
        ) : design === "story" ? (
          <StoryStepsEntry onAdd={add} />
        ) : design === "tap" ? (
          <OneTapEntry onAdd={add} onRemove={remove} />
        ) : design === "dial" ? (
          <DialEntry onAdd={add} />
        ) : design === "timeline" ? (
          <TimelinePlanEntry onAdd={add} />
        ) : (
          <ChatEntry onAdd={add} />
        )}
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
    padding: 16,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
}));
