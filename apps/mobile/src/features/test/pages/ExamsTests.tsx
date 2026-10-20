import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Chip } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { FeatureCard } from "@/features/test/FeatureCard";
import { BarRow, PreviewLabel } from "@/features/test/testKit";
import { mobileTheme, themedStyles } from "@/theme";

/** Sınav hazırlığı için özellik önerileri; mevcut Özet/Konular/Deneme/Analiz sekmelerinde olmayanlar. */
export function ExamsTests() {
  return (
    <View style={styles.stack}>
      <MistakeNotebook />
      <WeakTopics />
      <RevisionQueue />
      <DailyPace />
    </View>
  );
}

type Mistake = { id: number; subject: string; topic: string; note: string; solved: boolean };
const mistakes: Mistake[] = [
  {
    id: 1,
    subject: "Matematik",
    topic: "Türev",
    note: "Zincir kuralında iç fonksiyonun türevini unuttum.",
    solved: false,
  },
  { id: 2, subject: "Fizik", topic: "Elektrik", note: "Paralel dirençte toplamı ters almadım.", solved: false },
  { id: 3, subject: "Kimya", topic: "Mol", note: "Birim çevirisi: gram → mol.", solved: true },
  { id: 4, subject: "Matematik", topic: "Olasılık", note: "Koşullu olasılıkta paydayı yanlış seçtim.", solved: false },
];

function MistakeNotebook() {
  const [items, setItems] = useState(mistakes);
  const [filter, setFilter] = useState<"open" | "all">("open");
  const visible = items.filter(item => filter === "all" || !item.solved);
  const toggle = (id: number) =>
    setItems(previous => previous.map(item => (item.id === id ? { ...item, solved: !item.solved } : item)));

  return (
    <FeatureCard
      code="S1"
      kind="must"
      title="Yanlış soru defteri"
      why="Yanlış yapılan soru sebebiyle saklanır ve sınava kadar tekrar çözülür; hazırlık uygulamalarının en çok kullanılan bölümü."
    >
      <View style={styles.chips}>
        <Chip
          label={`Çözülmedi · ${items.filter(item => !item.solved).length}`}
          selected={filter === "open"}
          onPress={() => setFilter("open")}
        />
        <Chip label={`Tümü · ${items.length}`} selected={filter === "all"} onPress={() => setFilter("all")} />
      </View>
      {visible.map(item => (
        <Pressable
          key={item.id}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.solved }}
          accessibilityLabel={`${item.subject}, ${item.topic}: ${item.note}`}
          onPress={() => toggle(item.id)}
          style={styles.mistake}
        >
          <View style={styles.photo}>
            <Ionicons name="image-outline" size={22} color={mobileTheme.colors.textMuted} />
          </View>
          <View style={styles.mistakeCopy}>
            <Text style={styles.mistakeTopic}>
              {item.subject} · {item.topic}
            </Text>
            <Text numberOfLines={2} style={[styles.mistakeNote, item.solved && styles.solved]}>
              {item.note}
            </Text>
          </View>
          <Ionicons
            name={item.solved ? "checkmark-circle" : "ellipse-outline"}
            size={24}
            color={item.solved ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
          />
        </Pressable>
      ))}
      <Text style={styles.caption}>Gerçekte soru fotoğrafı kamerayla eklenir; burada yer tutucu var.</Text>
    </FeatureCard>
  );
}

const weakTopics = [
  { topic: "Olasılık", subject: "Matematik", accuracy: 0.42 },
  { topic: "Elektrik", subject: "Fizik", accuracy: 0.51 },
  { topic: "Organik kimya", subject: "Kimya", accuracy: 0.55 },
  { topic: "Paragraf", subject: "Türkçe", accuracy: 0.63 },
];

function WeakTopics() {
  const [planned, setPlanned] = useState<string[]>([]);
  return (
    <FeatureCard
      code="S2"
      kind="must"
      title="Zayıf konu radarı"
      why="Doğruluğu en düşük konular tek listede; bir dokunuşla bugünün planına eklenir. Ne çalışacağını düşünme yükü kalkar."
    >
      {weakTopics.map(item => {
        const isPlanned = planned.includes(item.topic);
        return (
          <View key={item.topic} style={styles.weakRow}>
            <View style={styles.weakCopy}>
              <BarRow
                label={item.topic}
                value={`%${Math.round(item.accuracy * 100)}`}
                ratio={item.accuracy}
                color={item.accuracy < 0.5 ? mobileTheme.colors.danger : mobileTheme.colors.warning}
              />
              <Text style={styles.caption}>{item.subject}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isPlanned ? `${item.topic} plandan çıkar` : `${item.topic} bugünün planına ekle`}
              onPress={() =>
                setPlanned(previous =>
                  isPlanned ? previous.filter(topic => topic !== item.topic) : [...previous, item.topic]
                )
              }
              style={[styles.planButton, isPlanned && styles.planButtonDone]}
            >
              <Ionicons
                name={isPlanned ? "checkmark" : "add"}
                size={20}
                color={isPlanned ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep}
              />
            </Pressable>
          </View>
        );
      })}
    </FeatureCard>
  );
}

const revisions = [
  { topic: "Türev", lastDays: 7, step: "3. tekrar" },
  { topic: "Hücre bölünmesi", lastDays: 3, step: "2. tekrar" },
  { topic: "Osmanlı kuruluş", lastDays: 1, step: "1. tekrar" },
];

function RevisionQueue() {
  const [done, setDone] = useState<string[]>([]);
  return (
    <FeatureCard
      code="S3"
      kind="plus"
      title="Aralıklı konu tekrarı"
      why="Çalışılan konu 1, 3, 7 ve 21 gün sonra yeniden önüne gelir; unutma eğrisine karşı en etkili yöntem."
    >
      <PreviewLabel>BUGÜN TEKRAR ZAMANI</PreviewLabel>
      {revisions.map(item => {
        const isDone = done.includes(item.topic);
        return (
          <Pressable
            key={item.topic}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isDone }}
            onPress={() =>
              setDone(previous => (isDone ? previous.filter(topic => topic !== item.topic) : [...previous, item.topic]))
            }
            style={styles.revision}
          >
            <Ionicons
              name={isDone ? "checkmark-circle" : "refresh-circle-outline"}
              size={26}
              color={isDone ? mobileTheme.colors.success : mobileTheme.colors.primary}
            />
            <View style={styles.mistakeCopy}>
              <Text style={[styles.revisionTopic, isDone && styles.solved]}>{item.topic}</Text>
              <Text style={styles.caption}>
                {item.lastDays} gün önce çalıştın · {item.step}
              </Text>
            </View>
          </Pressable>
        );
      })}
      <View style={styles.timeline} accessible accessibilityLabel="Tekrar aralıkları: 1, 3, 7, 21 gün">
        {["1g", "3g", "7g", "21g"].map((label, index) => (
          <View key={label} style={styles.timelineStep}>
            <View style={[styles.timelineDot, index < 2 && styles.timelineDotDone]} />
            <Text style={styles.caption}>{label}</Text>
          </View>
        ))}
      </View>
    </FeatureCard>
  );
}

const DAYS_LEFT = 142;
const CURRENT_NET = 68;

function DailyPace() {
  const [target, setTarget] = useState(85);
  const gap = Math.max(target - CURRENT_NET, 0);
  // Kaba model: her 1 net ≈ 120 doğru çözülmüş soru.
  const perDay = Math.ceil((gap * 120) / DAYS_LEFT);

  return (
    <FeatureCard
      code="S4"
      kind="plus"
      title="Hedef nete günlük tempo"
      why="Hedef net ve kalan gün, günlük soru sayısına çevrilir. Hedef değişince tempo anında görünür."
    >
      <InlineStepper
        label="Hedef net"
        display={String(target)}
        onDecrease={() => setTarget(value => Math.max(CURRENT_NET, value - 1))}
        onIncrease={() => setTarget(value => Math.min(120, value + 1))}
      />
      <View style={styles.pace}>
        <View style={styles.paceItem}>
          <Text style={styles.paceValue}>{DAYS_LEFT}</Text>
          <Text style={styles.caption}>gün kaldı</Text>
        </View>
        <View style={styles.paceItem}>
          <Text style={styles.paceValue}>+{gap}</Text>
          <Text style={styles.caption}>net gerekli</Text>
        </View>
        <View style={styles.paceItem}>
          <Text style={[styles.paceValue, styles.paceAccent]}>{perDay}</Text>
          <Text style={styles.caption}>soru / gün</Text>
        </View>
      </View>
    </FeatureCard>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  mistake: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64 },
  photo: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  mistakeCopy: { flex: 1, gap: 2 },
  mistakeTopic: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  mistakeNote: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  solved: { textDecorationLine: "line-through", color: mobileTheme.colors.textMuted },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  weakRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  weakCopy: { flex: 1, gap: 2 },
  planButton: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  planButtonDone: { backgroundColor: mobileTheme.colors.success },
  revision: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: mobileTheme.touchTarget.min },
  revisionTopic: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  timeline: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 8 },
  timelineStep: { alignItems: "center", gap: 4 },
  timelineDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: mobileTheme.colors.primary },
  timelineDotDone: { backgroundColor: mobileTheme.colors.primary },
  pace: { flexDirection: "row", justifyContent: "space-around" },
  paceItem: { alignItems: "center" },
  paceValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  paceAccent: { color: mobileTheme.colors.primary },
}));
