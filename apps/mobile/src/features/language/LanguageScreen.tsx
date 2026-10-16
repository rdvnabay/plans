import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { LanguageProfileDto, VocabularyCardDto } from "@personalhub/api-client";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListRow } from "@/components/ui/ListRow";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import {
  useCreateLanguageProfile,
  useCreateVocabularyCard,
  useLanguageProfiles,
  useReviewCard,
  useVocabularyCards,
} from "@/features/language/api";
import { mobileTheme } from "@/theme";

type LanguageSection = "review" | "add" | "words";

const sections = [
  { value: "review", label: "Tekrar" },
  { value: "add", label: "Ekle" },
  { value: "words", label: "Kelimeler" },
] as const;

const ratings = [
  { label: "Hatırlamadım", value: 0 },
  { label: "Zor", value: 2 },
  { label: "İyi", value: 4 },
  { label: "Kolay", value: 5 },
] as const;

export function LanguageScreen() {
  const profiles = useLanguageProfiles();
  return (
    <Screen>
      <ScreenHeader showBack title="Dil öğrenme" subtitle="Kelime ekle, zamanı gelince kısa tekrarlarla pekiştir." />
      <QueryState query={profiles} loadingText="Diller yükleniyor…">
        {data => (data.length ? <LanguageContent profiles={data} /> : <StartLanguage />)}
      </QueryState>
    </Screen>
  );
}

function StartLanguage() {
  const create = useCreateLanguageProfile();
  return (
    <EmptyState
      icon="language-outline"
      title="Henüz bir dil seçmedin"
      message={create.isError ? getMutationError(create.error, "Dil eklenemedi.") : "İngilizce ile başlayabilir, diğer dilleri web uygulamasından ekleyebilirsin."}
      actionLabel={create.isPending ? "Ekleniyor…" : "İngilizce ile başla"}
      onAction={() => create.mutate({ languageCode: "en", languageName: "İngilizce", currentLevel: "A1", flag: "🇬🇧" })}
    />
  );
}

function LanguageContent({ profiles }: { profiles: LanguageProfileDto[] }) {
  const [selectedCode, setSelectedCode] = useState(profiles[0]?.languageCode ?? "en");
  const [section, setSection] = useState<LanguageSection>("review");
  const profile = profiles.find(item => item.languageCode === selectedCode) ?? profiles[0];
  const cards = useVocabularyCards(profile?.languageCode);
  if (!profile) return null;

  return (
    <>
      {profiles.length > 1 ? (
        <View style={styles.chips}>
          {profiles.map(item => (
            <Chip
              key={item.id}
              label={`${item.flag || "🌐"} ${item.languageName}`}
              selected={item.languageCode === profile.languageCode}
              onPress={() => setSelectedCode(item.languageCode)}
            />
          ))}
        </View>
      ) : null}
      <StatRow>
        <StatTile label="Seviye" value={profile.currentLevel || "A1"} />
        <StatTile label="Kelime" value={String(profile.totalWords)} />
        <StatTile label="Tekrar bekleyen" value={String(profile.dueWordsCount)} />
      </StatRow>
      <SegmentedControl options={sections} value={section} onChange={setSection} />
      <QueryState query={cards} loadingText="Kartlar yükleniyor…">
        {data =>
          section === "review" ? (
            <ReviewSection cards={data} onAdd={() => setSection("add")} />
          ) : section === "add" ? (
            <AddWordSection languageCode={profile.languageCode} languageName={profile.languageName} />
          ) : (
            <WordsSection cards={data} />
          )
        }
      </QueryState>
    </>
  );
}

function ReviewSection({ cards, onAdd }: { cards: VocabularyCardDto[]; onAdd: () => void }) {
  const review = useReviewCard();
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const due = cards.filter(card => card.isDue);
  const card = due[0];

  if (cards.length === 0) {
    return (
      <EmptyState icon="albums-outline" title="Henüz kelime kartın yok" message="İlk kelimeni ekle; tekrar zamanı gelince burada görünür." actionLabel="Kelime ekle" onAction={onAdd} />
    );
  }
  if (!card) {
    return <EmptyState icon="checkmark-done-outline" title="Bugünlük tekrar bitti" message="Kartların zamanı geldiğinde burada olacak. Yeni kelime ekleyebilirsin." actionLabel="Kelime ekle" onAction={onAdd} />;
  }

  const revealed = revealedId === card.id;
  return (
    <Card>
      <Text style={styles.counter}>{due.length} kart tekrar bekliyor</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityHint={revealed ? undefined : "Anlamını göster"}
        disabled={revealed}
        onPress={() => setRevealedId(card.id)}
        style={styles.flashcard}
      >
        <Text style={styles.word}>{card.word}</Text>
        {card.phonetic ? <Text style={styles.phonetic}>{card.phonetic}</Text> : null}
        {revealed ? (
          <>
            <View style={styles.divider} />
            <Text style={styles.meaning}>{card.meaning}</Text>
            {card.exampleSentence ? <Text style={styles.example}>“{card.exampleSentence}”</Text> : null}
          </>
        ) : (
          <Text style={styles.hint}>Anlamı düşün, sonra dokun</Text>
        )}
      </Pressable>
      {revealed ? (
        <>
          <Text style={styles.question}>Ne kadar kolay hatırladın?</Text>
          <View style={styles.ratings}>
            {ratings.map(rating => (
              <View key={rating.value} style={styles.rating}>
                <Button
                  label={rating.label}
                  variant={rating.value >= 4 ? "primary" : "secondary"}
                  disabled={review.isPending}
                  onPress={() => review.mutate({ card, result: rating.value }, { onSuccess: () => setRevealedId(null) })}
                />
              </View>
            ))}
          </View>
        </>
      ) : (
        <Button label="Anlamı göster" variant="secondary" onPress={() => setRevealedId(card.id)} />
      )}
      {review.isError ? <StatusMessage status={{ tone: "error", text: getMutationError(review.error, "Tekrar kaydedilemedi.") }} /> : null}
    </Card>
  );
}

function AddWordSection({ languageCode, languageName }: { languageCode: string; languageName: string }) {
  const create = useCreateVocabularyCard();
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [example, setExample] = useState("");
  const [status, setStatus] = useState<Status>(null);
  const [submitted, setSubmitted] = useState(false);

  const save = () => {
    setSubmitted(true);
    setStatus(null);
    if (!word.trim() || !meaning.trim()) return;
    create.mutate(
      { languageCode, word: word.trim(), meaning: meaning.trim(), exampleSentence: example.trim() || undefined },
      {
        onSuccess: () => {
          setStatus({ tone: "success", text: `“${word.trim()}” eklendi. Sıradaki kelimeyi yazabilirsin.` });
          setWord("");
          setMeaning("");
          setExample("");
          setSubmitted(false);
        },
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Kart eklenemedi.") }),
      }
    );
  };

  return (
    <Card>
      <SectionHeader title={`${languageName} kelime`} />
      <TextField label="Kelime" value={word} onChangeText={setWord} autoCapitalize="none" placeholder="Örn. persistent" error={submitted && !word.trim() ? "Kelimeyi yaz." : undefined} />
      <TextField label="Anlamı" value={meaning} onChangeText={setMeaning} placeholder="Örn. azimli, kalıcı" error={submitted && !meaning.trim() ? "Anlamını yaz." : undefined} />
      <TextField label="Örnek cümle (isteğe bağlı)" value={example} onChangeText={setExample} placeholder="Bağlam hatırlamayı kolaylaştırır" />
      <StatusMessage status={status} />
      <Button label="Kartı ekle" loading={create.isPending} onPress={save} />
    </Card>
  );
}

function WordsSection({ cards }: { cards: VocabularyCardDto[] }) {
  if (cards.length === 0) return <Text style={styles.muted}>Henüz kelime eklenmedi.</Text>;
  return (
    <Card>
      <SectionHeader title={`${cards.length} kelime`} />
      {cards.slice(0, 30).map(card => (
        <ListRow
          key={card.id}
          title={card.word}
          subtitle={card.meaning}
          trailing={<Text style={card.isDue ? styles.due : styles.muted}>{card.isDue ? "Tekrar zamanı" : `${card.intervalDays} gün sonra`}</Text>}
        />
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  counter: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  flashcard: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 20,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  word: { ...mobileTheme.type.display, color: mobileTheme.colors.text, textAlign: "center" },
  phonetic: { ...mobileTheme.type.body, color: mobileTheme.colors.textMuted },
  divider: { width: 48, height: 2, borderRadius: 1, backgroundColor: mobileTheme.colors.border },
  meaning: { ...mobileTheme.type.heading, color: mobileTheme.colors.primaryDeep, textAlign: "center" },
  example: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary, textAlign: "center", fontStyle: "italic" },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  question: { ...mobileTheme.type.label, color: mobileTheme.colors.text, textAlign: "center" },
  ratings: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  rating: { flexBasis: "47%", flexGrow: 1 },
  due: { ...mobileTheme.type.caption, color: mobileTheme.colors.warning },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
});
