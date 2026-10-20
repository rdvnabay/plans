import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Chip } from "@/components/ui/Chip";
import { CountRow } from "@/components/ui/CountRow";
import { FeatureCard } from "@/features/test/FeatureCard";
import { formatClock, useInterval } from "@/features/test/testKit";
import { mobileTheme, themedStyles } from "@/theme";

/** İslami gelişim için özellik önerileri; mevcut farz işaretleme ve hatim takibine ek olarak. */
export function IslamTests() {
  return (
    <View style={styles.stack}>
      <PrayerTimes />
      <MissedPrayers />
      <Dhikr />
      <KhatmPlan />
    </View>
  );
}

/** Örnek vakitler (gün içindeki dakika); gerçekte konuma göre hesaplanır. */
const times = [
  { name: "İmsak", minute: 6 * 60 + 2 },
  { name: "Öğle", minute: 12 * 60 + 58 },
  { name: "İkindi", minute: 15 * 60 + 52 },
  { name: "Akşam", minute: 18 * 60 + 21 },
  { name: "Yatsı", minute: 19 * 60 + 43 },
];

const hhmm = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

function secondsNow() {
  const now = new Date();
  return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
}

function PrayerTimes() {
  const [now, setNow] = useState(secondsNow);
  useInterval(() => setNow(secondsNow()), true);
  const nextIndex = times.findIndex(time => time.minute * 60 > now);
  const next = times[nextIndex === -1 ? 0 : nextIndex];
  const left = nextIndex === -1 ? next.minute * 60 + 86400 - now : next.minute * 60 - now;

  return (
    <FeatureCard
      code="İ1"
      kind="must"
      title="Namaz vakitleri ve geri sayım"
      why="Bu tür uygulamaların açılış sebebi. Sıradaki vakte kalan süre büyük, günün vakitleri tek satırda; isteğe bağlı vakit hatırlatıcısı."
    >
      <View style={styles.countdown} accessible accessibilityLabel={`${next.name} vaktine ${formatClock(left)} kaldı`}>
        <Text style={styles.caption}>{next.name} vaktine</Text>
        <Text style={styles.countdownValue}>{formatClock(left)}</Text>
        <Text style={styles.caption}>İstanbul · örnek vakitler</Text>
      </View>
      <View style={styles.times}>
        {times.map(time => {
          const isNext = time.name === next.name;
          return (
            <View key={time.name} style={[styles.time, isNext && styles.timeNext]}>
              <Text style={[styles.timeName, isNext && styles.timeTextNext]}>{time.name}</Text>
              <Text style={[styles.timeValue, isNext && styles.timeTextNext]}>{hhmm(time.minute)}</Text>
            </View>
          );
        })}
      </View>
    </FeatureCard>
  );
}

const missedInitial = { Sabah: 120, Öğle: 85, İkindi: 90, Akşam: 60, Yatsı: 110, Vitir: 70 };

function MissedPrayers() {
  const [missed, setMissed] = useState<Record<string, number>>(missedInitial);
  const total = Object.values(missed).reduce((sum, value) => sum + value, 0);
  const startTotal = Object.values(missedInitial).reduce((sum, value) => sum + value, 0);

  return (
    <FeatureCard
      code="İ2"
      kind="must"
      title="Kaza namazı takibi"
      why="Kaza borcu vakit vakit girilir, kılındıkça düşer. Kalan toplam ve bu tempoyla bitiş süresi motive eder."
    >
      <View style={styles.missedHead}>
        <Text style={styles.missedValue}>{total}</Text>
        <Text style={styles.caption}>kalan kaza · bu ay {Math.max(startTotal - total, 0) + 18} kılındı</Text>
      </View>
      {Object.entries(missed)
        .slice(0, 3)
        .map(([name, value]) => (
          <CountRow
            key={name}
            label={name}
            value={value}
            onChange={next => setMissed(previous => ({ ...previous, [name]: next }))}
          />
        ))}
      <Text style={styles.caption}>
        Önizlemede ilk üç vakit; günde 2 kaza ile ~{Math.ceil(total / 2 / 30)} ayda biter.
      </Text>
    </FeatureCard>
  );
}

const DHIKRS = [
  { label: "Sübhanallah", target: 33 },
  { label: "Elhamdülillah", target: 33 },
  { label: "Allahu ekber", target: 34 },
] as const;

function Dhikr() {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const current = DHIKRS[index];
  const tap = () => {
    if (count + 1 >= current.target) {
      setCount(0);
      setIndex(value => (value + 1) % DHIKRS.length);
      return;
    }
    setCount(value => value + 1);
  };

  return (
    <FeatureCard
      code="İ3"
      kind="plus"
      title="Zikirmatik"
      why="Ekranın her yerine dokunarak sayılır; hedefe gelince sıradaki zikre geçer. Namaz sonrası tesbihatı için hazır sıra."
    >
      <View style={styles.chips}>
        {DHIKRS.map((item, itemIndex) => (
          <Chip
            key={item.label}
            label={item.label}
            selected={itemIndex === index}
            onPress={() => {
              setIndex(itemIndex);
              setCount(0);
            }}
          />
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${current.label}, ${count} / ${current.target}. Saymak için dokun`}
        onPress={tap}
        style={({ pressed }) => [styles.dhikr, pressed && styles.dhikrPressed]}
      >
        <Text style={styles.dhikrCount}>{count}</Text>
        <Text style={styles.caption}>
          / {current.target} · {current.label}
        </Text>
      </Pressable>
    </FeatureCard>
  );
}

const PAGES_LEFT = 604 - 248;
/** 2027 Ramazan başlangıcı (yaklaşık); gerçekte takvimden gelir. */
const RAMADAN = new Date(2027, 1, 8);

function KhatmPlan() {
  const [perDay, setPerDay] = useState(10);
  const days = Math.ceil(PAGES_LEFT / perDay);
  const finish = new Date();
  finish.setDate(finish.getDate() + days);
  const ramadan = finish <= RAMADAN;

  return (
    <FeatureCard
      code="İ4"
      kind="plus"
      title="Hatim planı"
      why="Mevcut hatim takibine hedef tarih eklenir: günlük sayfa seçilir, bitiş tarihi ve hedefe yetişip yetişmediği görünür."
    >
      <View style={styles.chips}>
        {[5, 10, 20].map(value => (
          <Chip
            key={value}
            label={`Günde ${value} sayfa`}
            selected={perDay === value}
            onPress={() => setPerDay(value)}
          />
        ))}
      </View>
      <View style={styles.khatm}>
        <Ionicons name="calendar-outline" size={22} color={mobileTheme.colors.primaryDeep} />
        <View style={styles.flex}>
          <Text style={styles.khatmValue}>
            {finish.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
          </Text>
          <Text style={styles.caption}>
            {PAGES_LEFT} sayfa · {days} gün · {ramadan ? "Ramazan’dan önce biter" : "Ramazan’a yetişmez"}
          </Text>
        </View>
      </View>
    </FeatureCard>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  flex: { flex: 1 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  countdown: { alignItems: "center", gap: 2, paddingVertical: 8 },
  countdownValue: {
    fontSize: 44,
    lineHeight: 50,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.text,
  },
  times: { flexDirection: "row", gap: 4 },
  time: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  timeNext: { backgroundColor: mobileTheme.colors.primary },
  timeName: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  timeValue: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  timeTextNext: { color: mobileTheme.colors.onPrimary },
  missedHead: { alignItems: "center" },
  missedValue: { ...mobileTheme.type.display, color: mobileTheme.colors.text },
  dhikr: {
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  dhikrPressed: { transform: [{ scale: 0.98 }] },
  dhikrCount: {
    fontSize: 64,
    lineHeight: 70,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.primaryDeep,
  },
  khatm: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  khatmValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
}));
