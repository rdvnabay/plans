import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Switch, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TextField } from "@/components/ui/TextField";
import { moduleCatalog, type ModuleKey } from "@/features/modules/moduleCatalog";
import { FeatureCard } from "@/features/test/FeatureCard";
import { BarRow, PreviewLabel } from "@/features/test/testKit";
import { mobileTheme, themedStyles } from "@/theme";

/** Alanlar arası planlama ve istatistik önerileri. */
export function GeneralTests() {
  return (
    <View style={styles.stack}>
      <WeeklyReview />
      <TimeAllocation />
      <GoalTree />
      <Reminders />
    </View>
  );
}

const moduleOf = (key: ModuleKey) => moduleCatalog.find(entry => entry.key === key);

const REVIEW_STEPS = ["Geçen hafta", "Ne iyi gitti?", "Gelecek hafta"] as const;

function WeeklyReview() {
  const [step, setStep] = useState(0);
  const [note, setNote] = useState("");
  const [focus, setFocus] = useState<ModuleKey[]>(["exams"]);

  return (
    <FeatureCard
      code="G1"
      kind="must"
      title="Haftalık değerlendirme"
      why="Profesyonel planlamanın çekirdeği: pazar akşamı 2 dakikalık 3 adım. Geçen haftaya bak, bir kazanımı yaz, gelecek haftanın odağını seç."
    >
      <View style={styles.steps}>
        {REVIEW_STEPS.map((label, index) => (
          <View key={label} style={[styles.step, index <= step && styles.stepActive]} />
        ))}
      </View>
      <Text style={styles.stepTitle}>
        {step + 1}/3 · {REVIEW_STEPS[step]}
      </Text>

      {step === 0 ? (
        <View style={styles.reviewStats}>
          {[
            ["%78", "plan tamamlandı"],
            ["11 sa", "odak süresi"],
            ["6/7", "aktif gün"],
          ].map(([value, label]) => (
            <View key={label} style={styles.reviewStat}>
              <Text style={styles.reviewValue}>{value}</Text>
              <Text style={styles.caption}>{label}</Text>
            </View>
          ))}
        </View>
      ) : step === 1 ? (
        <TextField
          label="Bu haftanın kazanımı"
          value={note}
          onChangeText={setNote}
          placeholder="ör. Türev konusunu bitirdim"
        />
      ) : (
        <View style={styles.chips}>
          {moduleCatalog.map(entry => {
            const selected = focus.includes(entry.key);
            return (
              <Chip
                key={entry.key}
                label={entry.title}
                icon={entry.icon}
                selected={selected}
                onPress={() =>
                  setFocus(previous =>
                    selected ? previous.filter(key => key !== entry.key) : [...previous, entry.key].slice(-2)
                  )
                }
              />
            );
          })}
        </View>
      )}

      <View style={styles.row}>
        {step > 0 ? (
          <View style={styles.flex}>
            <Button label="Geri" variant="secondary" onPress={() => setStep(value => value - 1)} />
          </View>
        ) : null}
        <View style={styles.flex}>
          <Button
            label={step === 2 ? "Haftayı başlat" : "İleri"}
            onPress={() => setStep(value => (value === 2 ? 0 : value + 1))}
          />
        </View>
      </View>
    </FeatureCard>
  );
}

type Period = "week" | "month";
const allocation: Record<Period, { key: ModuleKey; minutes: number; previous: number }[]> = {
  week: [
    { key: "exams", minutes: 420, previous: 380 },
    { key: "library", minutes: 210, previous: 240 },
    { key: "sports", minutes: 180, previous: 150 },
    { key: "language", minutes: 95, previous: 120 },
  ],
  month: [
    { key: "exams", minutes: 1650, previous: 1400 },
    { key: "library", minutes: 880, previous: 900 },
    { key: "sports", minutes: 720, previous: 610 },
    { key: "language", minutes: 410, previous: 520 },
  ],
};

const hours = (minutes: number) => `${Math.floor(minutes / 60)} sa ${minutes % 60 ? `${minutes % 60} dk` : ""}`.trim();

function TimeAllocation() {
  const [period, setPeriod] = useState<Period>("week");
  const rows = allocation[period];
  const total = rows.reduce((sum, row) => sum + row.minutes, 0);
  const max = Math.max(...rows.map(row => row.minutes));

  return (
    <FeatureCard
      code="G2"
      kind="must"
      title="Zaman nereye gitti?"
      why="Tüm alanlar tek grafikte: toplam süre, alan payı ve önceki döneme göre değişim. Önceliklerle zamanın uyuşup uyuşmadığı görülür."
    >
      <View style={styles.chips}>
        <Chip label="Bu hafta" selected={period === "week"} onPress={() => setPeriod("week")} />
        <Chip label="Bu ay" selected={period === "month"} onPress={() => setPeriod("month")} />
      </View>
      <Text style={styles.total}>{hours(total)}</Text>
      <View style={styles.stackBar} accessible accessibilityLabel="Alanlara göre süre dağılımı">
        {rows.map(row => (
          <View key={row.key} style={{ flex: row.minutes, backgroundColor: moduleOf(row.key)?.color }} />
        ))}
      </View>
      {rows.map(row => {
        const entry = moduleOf(row.key);
        const change = Math.round(((row.minutes - row.previous) / row.previous) * 100);
        return (
          <View key={row.key} style={styles.allocationRow}>
            <View style={styles.flex}>
              <BarRow
                label={entry?.title ?? row.key}
                value={hours(row.minutes)}
                ratio={row.minutes / max}
                color={entry?.color}
              />
            </View>
            <Text style={[styles.change, change >= 0 ? styles.up : styles.down]}>
              {change >= 0 ? "▲" : "▼"} %{Math.abs(change)}
            </Text>
          </View>
        );
      })}
    </FeatureCard>
  );
}

const goals = [
  {
    title: "YKS'de 85 net",
    module: "exams" as ModuleKey,
    results: [
      { label: "Haftada 600 soru", progress: 0.72 },
      { label: "Her hafta 1 deneme", progress: 0.5 },
    ],
  },
  {
    title: "Yılda 12 kitap",
    module: "library" as ModuleKey,
    results: [
      { label: "Günde 20 sayfa", progress: 0.85 },
      { label: "Ayda 1 kitap bitir", progress: 0.4 },
    ],
  },
];

function GoalTree() {
  const [open, setOpen] = useState(0);
  return (
    <FeatureCard
      code="G3"
      kind="plus"
      title="Hedef ağacı"
      why="Büyük hedef ölçülebilir alt hedeflere bölünür; günlük planlar bu alt hedeflere bağlanır. Her gün yapılanın neye hizmet ettiği görünür."
    >
      {goals.map((goal, index) => {
        const entry = moduleOf(goal.module);
        const progress = goal.results.reduce((sum, result) => sum + result.progress, 0) / goal.results.length;
        const expanded = open === index;
        return (
          <View key={goal.title} style={styles.goal}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`${goal.title}, yüzde ${Math.round(progress * 100)}`}
              onPress={() => setOpen(expanded ? -1 : index)}
              style={styles.goalHead}
            >
              <View style={[styles.goalIcon, { backgroundColor: entry?.tint }]}>
                <Ionicons name={entry?.icon ?? "flag-outline"} size={20} color={entry?.color} />
              </View>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <Text style={styles.goalPercent}>%{Math.round(progress * 100)}</Text>
              <Ionicons
                name={expanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={mobileTheme.colors.textMuted}
              />
            </Pressable>
            {expanded
              ? goal.results.map(result => (
                  <View key={result.label} style={styles.result}>
                    <View style={styles.branch} />
                    <View style={styles.flex}>
                      <Text style={styles.resultLabel}>{result.label}</Text>
                      <ProgressBar
                        value={result.progress}
                        color={entry?.color}
                        label={`${result.label}, yüzde ${Math.round(result.progress * 100)}`}
                      />
                    </View>
                  </View>
                ))
              : null}
          </View>
        );
      })}
    </FeatureCard>
  );
}

const reminders = [
  { key: "plan", label: "Planın başlarken", detail: "5 dk önce", icon: "alarm-outline" },
  { key: "evening", label: "Akşam küçük hatırlatma", detail: "Kayıt girmediysen 21:00", icon: "moon-outline" },
  { key: "review", label: "Haftalık değerlendirme", detail: "Pazar 20:00", icon: "calendar-outline" },
  { key: "quiet", label: "Sessiz saatler", detail: "23:00 – 08:00 bildirim yok", icon: "notifications-off-outline" },
] as const;

function Reminders() {
  const [enabled, setEnabled] = useState<string[]>(["plan", "quiet"]);
  return (
    <FeatureCard
      code="G4"
      kind="must"
      title="Akıllı hatırlatıcılar"
      why="Uygulamada hiç bildirim yok; alışkanlık uygulamalarında geri dönüşün ana sebebi. İzin ilk açılışta değil, ilk plan eklenince istenir."
    >
      <PreviewLabel>HATIRLATMALAR</PreviewLabel>
      {reminders.map(item => {
        const on = enabled.includes(item.key);
        return (
          <View key={item.key} style={styles.reminder}>
            <Ionicons name={item.icon} size={22} color={mobileTheme.colors.textSecondary} />
            <View style={styles.flex}>
              <Text style={styles.reminderLabel}>{item.label}</Text>
              <Text style={styles.caption}>{item.detail}</Text>
            </View>
            <Switch
              accessibilityLabel={item.label}
              value={on}
              onValueChange={value =>
                setEnabled(previous => (value ? [...previous, item.key] : previous.filter(key => key !== item.key)))
              }
              trackColor={{ true: mobileTheme.colors.primary, false: mobileTheme.colors.border }}
              thumbColor={mobileTheme.colors.surface}
            />
          </View>
        );
      })}
      <View style={styles.notification} accessible accessibilityLabel="Örnek bildirim">
        <Ionicons name="notifications" size={18} color={mobileTheme.colors.primary} />
        <View style={styles.flex}>
          <Text style={styles.reminderLabel}>Sapiens · 20 sayfa</Text>
          <Text style={styles.caption}>5 dk sonra okuma zamanın. Hazır olunca başla.</Text>
        </View>
      </View>
    </FeatureCard>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  row: { flexDirection: "row", gap: 8 },
  flex: { flex: 1 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  steps: { flexDirection: "row", gap: 6 },
  step: { flex: 1, height: 6, borderRadius: 3, backgroundColor: mobileTheme.colors.surfaceRaised },
  stepActive: { backgroundColor: mobileTheme.colors.primary },
  stepTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  reviewStats: { flexDirection: "row", justifyContent: "space-around" },
  reviewStat: { alignItems: "center" },
  reviewValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  total: { ...mobileTheme.type.display, color: mobileTheme.colors.text },
  stackBar: { flexDirection: "row", height: 14, gap: 2, overflow: "hidden", borderRadius: 7 },
  allocationRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  change: { ...mobileTheme.type.caption, width: 52, textAlign: "right" },
  up: { color: mobileTheme.colors.success },
  down: { color: mobileTheme.colors.textSecondary },
  goal: { gap: 8 },
  goalHead: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: mobileTheme.touchTarget.min },
  goalIcon: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  goalTitle: { ...mobileTheme.type.bodyStrong, flex: 1, color: mobileTheme.colors.text },
  goalPercent: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  result: { flexDirection: "row", gap: 12, paddingLeft: 17 },
  branch: { width: 2, borderRadius: 1, backgroundColor: mobileTheme.colors.border },
  resultLabel: { ...mobileTheme.type.label, marginBottom: 4, color: mobileTheme.colors.text },
  reminder: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: mobileTheme.touchTarget.min },
  reminderLabel: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  notification: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.background,
  },
}));
