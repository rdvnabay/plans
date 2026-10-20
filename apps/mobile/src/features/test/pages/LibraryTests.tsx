import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { TextField } from "@/components/ui/TextField";
import { BookGoalDesign } from "@/features/test/BookGoalDesign";
import { FeatureCard } from "@/features/test/FeatureCard";
import { FocusGoalDesign } from "@/features/test/FocusGoalDesign";
import { mockBook } from "@/features/test/mockReading";
import { formatClock, PreviewLabel, useInterval } from "@/features/test/testKit";
import { WeeklyGoalDesign } from "@/features/test/WeeklyGoalDesign";
import { mobileTheme, themedStyles } from "@/theme";

type GoalDesign = "focus" | "weekly" | "book";
const goalDesigns: readonly { value: GoalDesign; label: string }[] = [
  { value: "focus", label: "A · Odak" },
  { value: "weekly", label: "B · Hafta" },
  { value: "book", label: "C · Kitap" },
];

/** Kitaplar modülü için özellik önerileri. */
export function LibraryTests() {
  return (
    <View style={styles.stack}>
      <GoalDesigns />
      <ReadingSession />
      <Quotes />
      <FinishedBook />
    </View>
  );
}

function GoalDesigns() {
  const [design, setDesign] = useState<GoalDesign>("focus");
  return (
    <FeatureCard
      code="K1"
      kind="must"
      title="Okuma hedefi tasarımları"
      why="Önceki üç hedef tasarımı; biri Kitaplar ekranının üst kartı olabilir."
    >
      <SegmentedControl options={goalDesigns} value={design} onChange={setDesign} />
      {design === "focus" ? <FocusGoalDesign /> : design === "weekly" ? <WeeklyGoalDesign /> : <BookGoalDesign />}
    </FeatureCard>
  );
}

/** Başlangıç okuma hızı (sayfa/saat); her seans bitince ortalamaya katılır. */
const START_SPEED = 32;

function ReadingSession() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [endPage, setEndPage] = useState<number | null>(null);
  const [speed, setSpeed] = useState(START_SPEED);
  useInterval(() => setSeconds(value => value + 1), running);

  const left = mockBook.totalPages - mockBook.currentPage;
  const minutesLeft = Math.round((left / speed) * 60);
  const finish = () => {
    setRunning(false);
    // Bitiş sayfası bu hızla tahmin edilir; kullanıcı yalnız düzeltir.
    setEndPage(Math.min(mockBook.totalPages, mockBook.currentPage + Math.max(1, Math.round((seconds / 3600) * speed))));
  };
  const save = () => {
    const read = (endPage ?? mockBook.currentPage) - mockBook.currentPage;
    // Saniyeler kısa kalırsa (deneme) hız saçmalamasın diye en az 10 dakika sayılır.
    setSpeed(previous => Math.round((previous * 3 + (read / Math.max(seconds, 600)) * 3600) / 4));
    setEndPage(null);
    setSeconds(0);
  };

  return (
    <FeatureCard
      code="K2"
      kind="must"
      title="Okuma seansı zamanlayıcısı"
      why="Başlat-bitir, sonra yalnız bitiş sayfası. Süre ve sayfadan okuma hızı çıkar; kitabın kalan süresi tahmin edilir."
    >
      <View style={styles.sessionHead}>
        <Ionicons name="book-outline" size={20} color={mobileTheme.colors.textSecondary} />
        <Text numberOfLines={1} style={styles.sessionBook}>
          {mockBook.title} · s. {mockBook.currentPage}
        </Text>
      </View>
      <Text style={styles.clock} accessibilityLabel={`Geçen süre ${formatClock(seconds)}`}>
        {formatClock(seconds)}
      </Text>

      {endPage === null ? (
        <Button
          label={running ? "Bitir" : "Okumaya başla"}
          variant={running ? "secondary" : "primary"}
          onPress={running ? finish : () => setRunning(true)}
        />
      ) : (
        <View style={styles.sessionEnd}>
          <InlineStepper
            label="Kaldığın sayfa"
            display={String(endPage)}
            onDecrease={() => setEndPage(value => Math.max(mockBook.currentPage + 1, (value ?? 0) - 1))}
            onIncrease={() => setEndPage(value => Math.min(mockBook.totalPages, (value ?? 0) + 1))}
          />
          <Button label={`Kaydet · ${endPage - mockBook.currentPage} sayfa`} onPress={save} />
        </View>
      )}

      <View style={styles.estimate}>
        <Ionicons name="speedometer-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        <Text style={styles.estimateText}>
          Saatte ~{speed} sayfa · bitirmene{" "}
          <Text style={styles.strong}>
            {Math.floor(minutesLeft / 60)} sa {minutesLeft % 60} dk
          </Text>{" "}
          kaldı
        </Text>
      </View>
    </FeatureCard>
  );
}

type Quote = { id: number; text: string; page: number };
const initialQuotes: Quote[] = [
  { id: 1, text: "Hikâyeler, büyük gruplar hâlinde iş birliği yapmamızı sağladı.", page: 41 },
  { id: 2, text: "Lüks, zamanla ihtiyaca dönüşür ve yeni yükümlülükler doğurur.", page: 97 },
];

function Quotes() {
  const [quotes, setQuotes] = useState(initialQuotes);
  const [draft, setDraft] = useState("");
  const add = () => {
    const text = draft.trim();
    if (!text) return;
    setQuotes(previous => [{ id: Date.now(), text, page: mockBook.currentPage }, ...previous]);
    setDraft("");
  };

  return (
    <FeatureCard
      code="K3"
      kind="plus"
      title="Alıntı ve notlar"
      why="Okurken beğenilen cümle sayfasıyla saklanır; kitap bitince en değerli kısım bunlar olur."
    >
      <TextField
        label={`Alıntı · s. ${mockBook.currentPage}`}
        value={draft}
        onChangeText={setDraft}
        placeholder="Cümleyi yaz veya yapıştır"
        multiline
      />
      <Button label="Alıntıyı ekle" variant="secondary" onPress={add} disabled={!draft.trim()} />
      {quotes.map(quote => (
        <View key={quote.id} style={styles.quote}>
          <Text style={styles.quoteText}>“{quote.text}”</Text>
          <Text style={styles.quotePage}>s. {quote.page}</Text>
        </View>
      ))}
    </FeatureCard>
  );
}

function FinishedBook() {
  const [rating, setRating] = useState(0);
  return (
    <FeatureCard
      code="K4"
      kind="plus"
      title="Kitap bitti kartı"
      why="Bitiş anı ödüllendirilir: kaç günde, hangi tempoda okunduğu ve tek dokunuşla puan."
    >
      <View style={styles.finished}>
        <Ionicons name="ribbon-outline" size={36} color={mobileTheme.colors.success} />
        <Text style={styles.finishedTitle}>{mockBook.title} bitti</Text>
        <View style={styles.finishedStats}>
          {[
            ["23", "gün"],
            ["412", "sayfa"],
            ["18", "sayfa/gün"],
          ].map(([value, label]) => (
            <View key={label} style={styles.finishedStat}>
              <Text style={styles.finishedValue}>{value}</Text>
              <Text style={styles.finishedLabel}>{label}</Text>
            </View>
          ))}
        </View>
      </View>
      <PreviewLabel>PUANIN</PreviewLabel>
      <View style={styles.stars} accessibilityRole="radiogroup">
        {[1, 2, 3, 4, 5].map(star => (
          <Pressable
            key={star}
            accessibilityRole="radio"
            accessibilityLabel={`${star} yıldız`}
            accessibilityState={{ selected: rating === star }}
            onPress={() => setRating(star)}
            style={styles.star}
          >
            <Ionicons name={star <= rating ? "star" : "star-outline"} size={30} color={mobileTheme.colors.accent} />
          </Pressable>
        ))}
      </View>
    </FeatureCard>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  sessionHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  sessionBook: { ...mobileTheme.type.bodyStrong, flex: 1, color: mobileTheme.colors.textSecondary },
  clock: {
    fontSize: 52,
    lineHeight: 58,
    fontWeight: "800",
    textAlign: "center",
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.text,
  },
  sessionEnd: { gap: 10 },
  estimate: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  estimateText: { ...mobileTheme.type.label, flex: 1, color: mobileTheme.colors.text },
  strong: { fontWeight: "800" },
  quote: { gap: 4, paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: mobileTheme.colors.accent },
  quoteText: { ...mobileTheme.type.body, fontStyle: "italic", color: mobileTheme.colors.text },
  quotePage: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  finished: { alignItems: "center", gap: 8, paddingVertical: 8 },
  finishedTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  finishedStats: { flexDirection: "row", gap: 24 },
  finishedStat: { alignItems: "center" },
  finishedValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  finishedLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  stars: { flexDirection: "row", justifyContent: "center", gap: 4 },
  star: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
}));
