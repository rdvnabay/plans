import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { FeatureCard } from "@/features/test/FeatureCard";
import { BarRow, formatClock, PreviewLabel, useInterval } from "@/features/test/testKit";
import { mobileTheme, themedStyles } from "@/theme";

/** Spor için özellik önerileri; mevcut süre/mesafe kayıtlarında olmayan kuvvet antrenmanı tarafı ağırlıkta. */
export function SportsTests() {
  return (
    <View style={styles.stack}>
      <SetLogger />
      <RestTimer />
      <BodyTrend />
      <MuscleBalance />
    </View>
  );
}

type WorkSet = { weight: number; reps: number; done: boolean };
const PREVIOUS = [
  { weight: 60, reps: 8 },
  { weight: 60, reps: 8 },
  { weight: 62.5, reps: 6 },
];

function SetLogger() {
  const [sets, setSets] = useState<WorkSet[]>(PREVIOUS.map(item => ({ ...item, done: false })));
  const update = (index: number, change: Partial<WorkSet>) =>
    setSets(previous => previous.map((item, i) => (i === index ? { ...item, ...change } : item)));

  return (
    <FeatureCard
      code="P1"
      kind="must"
      title="Set · tekrar · ağırlık"
      why="Salon antrenmanının temeli. Her setin yanında geçen seferki değer durur; aşınca rekor işareti çıkar (kademeli yüklenme)."
    >
      <Text style={styles.exercise}>Bench press</Text>
      <View style={styles.setHeader}>
        <Text style={[styles.th, styles.colSet]}>SET</Text>
        <Text style={[styles.th, styles.colPrev]}>GEÇEN</Text>
        <Text style={[styles.th, styles.colValue]}>KG</Text>
        <Text style={[styles.th, styles.colValue]}>TEKRAR</Text>
        <View style={styles.colCheck} />
      </View>
      {sets.map((item, index) => {
        // Rekor: bu set geçen seferki aynı setin hacmini (kg × tekrar) aştı.
        const record = item.weight * item.reps > PREVIOUS[index].weight * PREVIOUS[index].reps;
        return (
          <View key={index} style={[styles.setRow, item.done && styles.setDone]}>
            <Text style={[styles.td, styles.colSet]}>{index + 1}</Text>
            <Text style={[styles.prev, styles.colPrev]}>
              {PREVIOUS[index].weight.toLocaleString("tr-TR")}×{PREVIOUS[index].reps}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Set ${index + 1} ağırlığı ${item.weight} kilo, artır`}
              onPress={() => update(index, { weight: item.weight + 2.5 })}
              style={styles.colValue}
            >
              <Text style={styles.value}>{item.weight.toLocaleString("tr-TR")}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Set ${index + 1} tekrarı ${item.reps}, artır`}
              onPress={() => update(index, { reps: item.reps + 1 })}
              style={styles.colValue}
            >
              <Text style={styles.value}>{item.reps}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel={`Set ${index + 1} tamamlandı`}
              accessibilityState={{ checked: item.done }}
              onPress={() => update(index, { done: !item.done })}
              style={styles.colCheck}
            >
              <Ionicons
                name={item.done ? "checkmark-circle" : "ellipse-outline"}
                size={26}
                color={item.done ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
              />
            </Pressable>
            {record ? (
              <Ionicons name="trophy" size={16} color={mobileTheme.colors.accent} style={styles.record} />
            ) : null}
          </View>
        );
      })}
      <Text style={styles.caption}>Değere dokununca artar (+2,5 kg / +1 tekrar). Gerçekte −/+ ve klavye olur.</Text>
    </FeatureCard>
  );
}

const REST_OPTIONS = [60, 90, 120] as const;

function RestTimer() {
  const [duration, setDuration] = useState<number>(90);
  const [left, setLeft] = useState<number | null>(null);
  const running = left !== null && left > 0;
  useInterval(() => {
    if (left === 1) AccessibilityInfo.announceForAccessibility("Dinlenme bitti, hazır");
    setLeft(value => (value === null ? null : Math.max(value - 1, 0)));
  }, running);
  const ratio = left === null ? 0 : Math.min(Math.max(1 - left / duration, 0), 1);

  return (
    <FeatureCard
      code="P2"
      kind="must"
      title="Set arası dinlenme sayacı"
      why="Set işaretlenince kendiliğinden başlar; süre dolunca titreşimle haber verir. Telefonu bırakıp saate bakma derdi biter."
    >
      <View style={styles.chips}>
        {REST_OPTIONS.map(option => (
          <Chip
            key={option}
            label={formatClock(option)}
            selected={duration === option}
            onPress={() => !running && setDuration(option)}
          />
        ))}
      </View>
      <View style={styles.restBox}>
        <View style={[styles.restFill, { width: `${ratio * 100}%` }]} />
        <Text style={styles.restClock}>
          {left === null ? formatClock(duration) : left === 0 ? "Hazır!" : formatClock(left)}
        </Text>
      </View>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button
            label={running ? "Atla" : "Dinlenmeyi başlat"}
            variant={running ? "secondary" : "primary"}
            onPress={() => setLeft(running ? null : duration)}
          />
        </View>
        {running ? (
          <View style={styles.flex}>
            <Button label="+15 sn" variant="secondary" onPress={() => setLeft(value => (value ?? 0) + 15)} />
          </View>
        ) : null}
      </View>
    </FeatureCard>
  );
}

const weights = [82.4, 82.1, 81.9, 82.0, 81.5, 81.2, 81.3, 80.9];

function BodyTrend() {
  const min = Math.min(...weights) - 0.5;
  const max = Math.max(...weights) + 0.5;
  const last = weights[weights.length - 1];
  return (
    <FeatureCard
      code="P3"
      kind="plus"
      title="Kilo ve ölçü trendi"
      why="Antrenmanın sonucu görünür olur. Günlük dalgalanma yerine haftalık ortalama çizgisi gösterilir; motivasyonu bozmaz."
    >
      <View style={styles.trendHead}>
        <Text style={styles.trendValue}>{last.toLocaleString("tr-TR")} kg</Text>
        <View style={styles.delta}>
          <Ionicons name="trending-down" size={16} color={mobileTheme.colors.success} />
          <Text style={styles.deltaText}>
            {(weights[0] - last).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} kg · 8 hafta
          </Text>
        </View>
      </View>
      <View style={styles.trend} accessible accessibilityLabel="Son 8 haftanın kilo grafiği, düşüş eğiliminde">
        {weights.map((value, index) => (
          <View key={index} style={styles.trendColumn}>
            <View style={[styles.trendDot, { bottom: ((value - min) / (max - min)) * 72 }]} />
          </View>
        ))}
      </View>
      <View style={styles.row}>
        {["Bel 86 cm", "Göğüs 101 cm", "Kol 35 cm"].map(label => (
          <View key={label} style={styles.measure}>
            <Text style={styles.measureText}>{label}</Text>
          </View>
        ))}
      </View>
    </FeatureCard>
  );
}

const muscles = [
  { label: "Göğüs", sets: 12 },
  { label: "Sırt", sets: 14 },
  { label: "Bacak", sets: 6 },
  { label: "Omuz", sets: 9 },
  { label: "Kol", sets: 10 },
];

function MuscleBalance() {
  const target = 12;
  const weakest = muscles.reduce((low, item) => (item.sets < low.sets ? item : low));
  return (
    <FeatureCard
      code="P4"
      kind="plus"
      title="Kas grubu dengesi"
      why="Haftalık set sayısı kas grubuna göre; ihmal edilen bölge tek cümleyle söylenir. Sakatlık riskini ve dengesiz gelişimi azaltır."
    >
      <PreviewLabel>BU HAFTA · HEDEF 12 SET</PreviewLabel>
      {muscles.map(item => (
        <BarRow
          key={item.label}
          label={item.label}
          value={`${item.sets} set`}
          ratio={item.sets / 16}
          color={item.sets >= target ? mobileTheme.colors.success : mobileTheme.colors.primary}
        />
      ))}
      <View style={styles.tip}>
        <Ionicons name="bulb-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        <Text style={styles.tipText}>
          {weakest.label} bu hafta geride; sonraki antrenmana {target - weakest.sets} set eklenebilir.
        </Text>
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
  exercise: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  setHeader: { flexDirection: "row", alignItems: "center" },
  th: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.sm,
  },
  setDone: { backgroundColor: mobileTheme.colors.surfaceRaised },
  colSet: { width: 40, textAlign: "center" },
  colPrev: { width: 64 },
  colValue: { flex: 1, minHeight: mobileTheme.touchTarget.min, alignItems: "center", justifyContent: "center" },
  colCheck: { width: mobileTheme.touchTarget.min, alignItems: "center", justifyContent: "center" },
  td: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  prev: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  value: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  record: { position: "absolute", right: 52, top: 6 },
  restBox: {
    height: 72,
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  restFill: { position: "absolute", left: 0, top: 0, bottom: 0, backgroundColor: mobileTheme.colors.primarySoft },
  restClock: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "800",
    textAlign: "center",
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.text,
  },
  trendHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  trendValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  delta: { flexDirection: "row", alignItems: "center", gap: 4 },
  deltaText: { ...mobileTheme.type.label, color: mobileTheme.colors.success },
  trend: {
    flexDirection: "row",
    height: 84,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  trendColumn: { flex: 1, alignItems: "center" },
  trendDot: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.primary,
  },
  measure: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  measureText: { ...mobileTheme.type.caption, color: mobileTheme.colors.text },
  tip: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.accentSoft,
  },
  tipText: { ...mobileTheme.type.label, flex: 1, color: mobileTheme.colors.text },
}));
