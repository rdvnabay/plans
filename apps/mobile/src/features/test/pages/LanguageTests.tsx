import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { FeatureCard } from "@/features/test/FeatureCard";
import { BarRow, PreviewLabel } from "@/features/test/testKit";
import { mobileTheme, themedStyles } from "@/theme";

/** Dil öğrenme için özellik önerileri; mevcut beceri kayıtlarına ek olarak. */
export function LanguageTests() {
  return (
    <View style={styles.stack}>
      <Flashcards />
      <DailyStreak />
      <LevelJourney />
      <MiniQuiz />
    </View>
  );
}

const cards = [
  { word: "reluctant", meaning: "isteksiz, gönülsüz", example: "She was reluctant to leave." },
  { word: "thorough", meaning: "titiz, eksiksiz", example: "He did a thorough check." },
  { word: "to postpone", meaning: "ertelemek", example: "They postponed the meeting." },
];

/** Değerlendirme düğmeleri ve bir sonraki tekrar aralığı (Anki benzeri). */
const grades = [
  { label: "Tekrar", next: "1 dk", tone: "danger" },
  { label: "Zor", next: "1 gün", tone: "warning" },
  { label: "İyi", next: "3 gün", tone: "primary" },
  { label: "Kolay", next: "7 gün", tone: "success" },
] as const;

function Flashcards() {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const card = cards[index % cards.length];
  const grade = () => {
    setReviewed(value => value + 1);
    setRevealed(false);
    setIndex(value => value + 1);
  };

  return (
    <FeatureCard
      code="D1"
      kind="must"
      title="Kelime kartları (aralıklı tekrar)"
      why="Kart yalnız unutulmak üzereyken gelir; düğmede bir sonraki tekrarın ne zaman olacağı yazar. Dil uygulamalarının çekirdeği."
    >
      <Text style={styles.caption}>
        Bugün {Math.max(12 - reviewed, 0)} kart kaldı · {reviewed} tekrar
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={revealed ? `${card.word}: ${card.meaning}` : `${card.word}. Anlamı görmek için dokun`}
        onPress={() => setRevealed(true)}
        style={styles.flashcard}
      >
        <Text style={styles.word}>{card.word}</Text>
        {revealed ? (
          <>
            <Text style={styles.meaning}>{card.meaning}</Text>
            <Text style={styles.example}>{card.example}</Text>
          </>
        ) : (
          <Text style={styles.caption}>Anlamı görmek için dokun</Text>
        )}
      </Pressable>
      {revealed ? (
        <View style={styles.grades}>
          {grades.map(item => (
            <Pressable
              key={item.label}
              accessibilityRole="button"
              accessibilityLabel={`${item.label}, sonraki tekrar ${item.next}`}
              onPress={grade}
              style={({ pressed }) => [styles.grade, pressed && styles.pressed]}
            >
              <Text style={[styles.gradeLabel, { color: mobileTheme.colors[item.tone] }]}>{item.label}</Text>
              <Text style={styles.caption}>{item.next}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </FeatureCard>
  );
}

const WEEK = ["P", "S", "Ç", "P", "C", "C", "P"];

function DailyStreak() {
  const [minutes, setMinutes] = useState(6);
  const [freezeUsed, setFreezeUsed] = useState(false);
  const goal = 10;
  const done = minutes >= goal;
  const history = [true, true, false, true, true, true, done];

  return (
    <FeatureCard
      code="D2"
      kind="must"
      title="Günlük hedef ve nazik seri"
      why="Dil kalıcılığı süreklilikle gelir. Küçük günlük hedef (10 dk) ve kaçan gün için seri dondurma: ceza yok, devamlılık var."
    >
      <View style={styles.streakHead}>
        <Ionicons name="flame" size={30} color={done ? mobileTheme.colors.accent : mobileTheme.colors.textMuted} />
        <Text style={styles.streakValue}>{done ? 13 : 12} gün</Text>
        <Text style={styles.caption}>{done ? "bugün tamam" : `bugün ${goal - minutes} dk kaldı`}</Text>
      </View>
      <View style={styles.week}>
        {history.map((ok, day) => {
          const frozen = day === 2 && freezeUsed;
          return (
            <View key={day} style={styles.weekDay}>
              <View style={[styles.weekDot, ok && styles.weekDotDone, frozen && styles.weekDotFrozen]}>
                {ok ? (
                  <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onAccent} />
                ) : frozen ? (
                  <Ionicons name="snow" size={14} color={mobileTheme.colors.primaryDeep} />
                ) : null}
              </View>
              <Text style={styles.caption}>{WEEK[day]}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button label="+5 dk pratik" variant="secondary" onPress={() => setMinutes(value => value + 5)} />
        </View>
        <View style={styles.flex}>
          <Button
            label={freezeUsed ? "Dondurma kullanıldı" : "Çarşambayı dondur"}
            variant="secondary"
            onPress={() => setFreezeUsed(true)}
            disabled={freezeUsed}
          />
        </View>
      </View>
    </FeatureCard>
  );
}

function LevelJourney() {
  return (
    <FeatureCard
      code="D3"
      kind="plus"
      title="Seviye yolculuğu"
      why="A1–C2 seviyesi hedefe dönüşür: bir sonraki seviyeye yaklaşık kaç saat kaldığı ve bu tempoyla ne zaman ulaşılacağı."
    >
      <View style={styles.levels}>
        {["A1", "A2", "B1", "B2", "C1", "C2"].map((level, index) => (
          <View key={level} style={[styles.level, index < 2 && styles.levelDone, index === 2 && styles.levelCurrent]}>
            <Text style={[styles.levelText, index < 2 && styles.levelTextDone]}>{level}</Text>
          </View>
        ))}
      </View>
      <BarRow label="B1'e" value="96 / 180 sa" ratio={96 / 180} />
      <Text style={styles.body}>
        Haftada ~4 saatle <Text style={styles.strong}>B1’e 21 hafta</Text> (Mart sonu).
      </Text>
    </FeatureCard>
  );
}

const quiz = {
  sentence: "We had to ___ the trip because of the storm.",
  options: ["postpone", "reluctant", "thorough"],
  answer: "postpone",
};

function MiniQuiz() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <FeatureCard
      code="D4"
      kind="plus"
      title="Kendi kelimelerinden mini test"
      why="Kartlardaki kelimeler cümle içinde boşluk doldurmaya dönüşür; ezber yerine kullanım öğrenilir."
    >
      <PreviewLabel>BOŞLUĞU DOLDUR</PreviewLabel>
      <Text style={styles.sentence}>{quiz.sentence}</Text>
      <View style={styles.options}>
        {quiz.options.map(option => {
          const chosen = picked === option;
          const correct = option === quiz.answer;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: chosen }}
              accessibilityLabel={picked && correct ? `${option}, doğru cevap` : chosen ? `${option}, yanlış` : option}
              onPress={() => setPicked(option)}
              style={[
                styles.option,
                picked && correct && styles.optionCorrect,
                chosen && !correct && styles.optionWrong,
              ]}
            >
              <Text style={styles.optionText}>{option}</Text>
              {picked && correct ? (
                <Ionicons name="checkmark-circle" size={20} color={mobileTheme.colors.success} />
              ) : null}
              {chosen && !correct ? <Ionicons name="close-circle" size={20} color={mobileTheme.colors.danger} /> : null}
            </Pressable>
          );
        })}
      </View>
      {picked ? <Button label="Sonraki soru" variant="secondary" onPress={() => setPicked(null)} /> : null}
    </FeatureCard>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
  strong: { fontWeight: "700" },
  row: { flexDirection: "row", gap: 8 },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  flashcard: {
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 20,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  word: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  meaning: { ...mobileTheme.type.heading, color: mobileTheme.colors.primaryDeep },
  example: {
    ...mobileTheme.type.body,
    fontStyle: "italic",
    textAlign: "center",
    color: mobileTheme.colors.textSecondary,
  },
  grades: { flexDirection: "row", gap: 6 },
  grade: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  gradeLabel: { ...mobileTheme.type.label },
  streakHead: { alignItems: "center", gap: 2 },
  streakValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  week: { flexDirection: "row", justifyContent: "space-between" },
  weekDay: { alignItems: "center", gap: 4 },
  weekDot: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  weekDotDone: { backgroundColor: mobileTheme.colors.accent },
  weekDotFrozen: { backgroundColor: mobileTheme.colors.primarySoft },
  levels: { flexDirection: "row", gap: 6 },
  level: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  levelDone: { backgroundColor: mobileTheme.colors.primary },
  levelCurrent: { borderWidth: 2, borderColor: mobileTheme.colors.primary },
  levelText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  levelTextDone: { color: mobileTheme.colors.onPrimary },
  sentence: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  options: { gap: 8 },
  option: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
  },
  optionCorrect: { borderColor: mobileTheme.colors.success },
  optionWrong: { borderColor: mobileTheme.colors.danger },
  optionText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
}));
