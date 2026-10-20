import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { moduleCatalog, type ModuleKey } from "@/features/modules/moduleCatalog";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Test2: plan ve kayıt girişi denemelerinin ortak sahte verisi. Backend'e gitmez; eklenenler yalnız
 * ekranın durumunda tutulur.
 */

export type EntryArea = "library" | "exams" | "sports" | "language" | "general";
export type EntryUnit = "sayfa" | "soru" | "dk";
export type EntryMode = "log" | "plan";

export type Entry = {
  id: string;
  mode: EntryMode;
  area: EntryArea;
  item: string;
  amount: number;
  unit: EntryUnit;
  /** "21:00", "Yarın 09:00" gibi; kayıtta boş = az önce. */
  when?: string;
};

export type AreaMeta = {
  key: EntryArea;
  label: string;
  unit: EntryUnit;
  presets: readonly number[];
  items: readonly string[];
};

export const areas: readonly AreaMeta[] = [
  { key: "library", label: "Kitap", unit: "sayfa", presets: [10, 20, 30, 50], items: ["Sapiens", "Simyacı"] },
  { key: "exams", label: "Sınav", unit: "soru", presets: [20, 40, 60, 80], items: ["Türev", "Elektrik", "Paragraf"] },
  { key: "sports", label: "Spor", unit: "dk", presets: [20, 30, 45, 60], items: ["Koşu", "Fitness", "Yüzme"] },
  {
    key: "language",
    label: "Dil",
    unit: "dk",
    presets: [10, 15, 30, 45],
    items: ["İngilizce okuma", "İngilizce dinleme"],
  },
  { key: "general", label: "Genel", unit: "dk", presets: [15, 30, 60, 90], items: ["Proje", "Ev işi"] },
];

export const areaMeta = (key: EntryArea): AreaMeta => areas.find(area => area.key === key) ?? areas[areas.length - 1];

/** Sık yapılanlar; hızlı girişlerin başlangıç önerileri. */
export const favorites: readonly Omit<Entry, "id" | "mode">[] = [
  { area: "library", item: "Sapiens", amount: 20, unit: "sayfa" },
  { area: "sports", item: "Koşu", amount: 30, unit: "dk" },
  { area: "exams", item: "Türev", amount: 40, unit: "soru" },
  { area: "language", item: "İngilizce okuma", amount: 15, unit: "dk" },
  { area: "sports", item: "Fitness", amount: 45, unit: "dk" },
  { area: "library", item: "Simyacı", amount: 10, unit: "sayfa" },
];

/** Sık yapılanların öğe adına göre tekilleştirilmiş hâli (seçim listeleri için). */
export const uniqueFavorites = favorites.filter(
  (item, index) => favorites.findIndex(other => other.item === item.item) === index
);

const fallbackIcon: keyof typeof Ionicons.glyphMap = "create-outline";

/** Alanın ikon ve renkleri; modüller katalogdan, genel iş temadan. */
export function areaVisual(area: EntryArea): { icon: keyof typeof Ionicons.glyphMap; color: string; tint: string } {
  const entry = area === "general" ? undefined : moduleCatalog.find(item => item.key === (area as ModuleKey));
  return entry
    ? { icon: entry.icon, color: entry.color, tint: entry.tint }
    : { icon: fallbackIcon, color: mobileTheme.colors.primaryDeep, tint: mobileTheme.colors.primarySoft };
}

export const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function describeEntry(entry: Pick<Entry, "item" | "amount" | "unit">): string {
  return `${entry.item} · ${entry.amount} ${entry.unit}`;
}

/** Alan ikonu dairesi (kayıt satırları, öneriler). */
export function AreaBadge({ area, size = 36 }: { area: EntryArea; size?: number }) {
  const visual = areaVisual(area);
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2.6, backgroundColor: visual.tint }]}>
      <Ionicons name={visual.icon} size={size * 0.5} color={visual.color} />
    </View>
  );
}

/** Test2'de eklenenlerin listesi; her denemenin sonucunu aynı yerde gösterir. */
export function EntryList({ entries }: { entries: readonly Entry[] }) {
  if (entries.length === 0) return <Text style={styles.empty}>Henüz bir şey eklenmedi. Yukarıdan dene.</Text>;
  return (
    <View style={styles.list}>
      {entries.map(entry => (
        <View
          key={entry.id}
          style={styles.row}
          accessible
          accessibilityLabel={`${entry.mode === "log" ? "Kayıt" : "Plan"}: ${describeEntry(entry)}${entry.when ? `, ${entry.when}` : ""}`}
        >
          <AreaBadge area={entry.area} />
          <View style={styles.copy}>
            <Text numberOfLines={1} style={styles.title}>
              {describeEntry(entry)}
            </Text>
            <Text style={styles.meta}>{entry.when ?? "Az önce"}</Text>
          </View>
          <View style={[styles.mode, entry.mode === "plan" ? styles.modePlan : styles.modeLog]}>
            <Ionicons
              name={entry.mode === "plan" ? "calendar-outline" : "checkmark"}
              size={14}
              color={entry.mode === "plan" ? mobileTheme.colors.primaryDeep : mobileTheme.colors.onPrimary}
            />
            <Text style={[styles.modeText, entry.mode === "log" && styles.modeTextLog]}>
              {entry.mode === "plan" ? "Plan" : "Yaptım"}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = themedStyles(() => ({
  badge: { alignItems: "center", justifyContent: "center" },
  empty: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted },
  list: { gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  copy: { flex: 1 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  meta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  mode: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  modeLog: { backgroundColor: mobileTheme.colors.success },
  modePlan: { backgroundColor: mobileTheme.colors.primarySoft },
  modeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep },
  modeTextLog: { color: mobileTheme.colors.onPrimary },
}));
