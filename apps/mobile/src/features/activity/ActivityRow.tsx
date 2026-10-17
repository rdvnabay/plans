import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { formatDuration, formatTimeOfDay, type DayActivity, type DayActivityModule } from "@personalhub/shared";
import { moduleCatalog, type ModuleEntry } from "@/features/modules/moduleCatalog";
import { mobileTheme, themedStyles } from "@/theme";

export type ModuleMeta = { name: string; icon: ModuleEntry["icon"]; color: string; tint: string; entry?: ModuleEntry };

const extraModules: Partial<Record<DayActivityModule, Omit<ModuleMeta, "color" | "tint">>> = {
  tech: { name: "Teknoloji", icon: "code-slash-outline" },
  health: { name: "Sağlık", icon: "heart-outline" },
  other: { name: "Diğer", icon: "ellipse-outline" },
};

export function metaFor(module: DayActivityModule): ModuleMeta {
  const entry = moduleCatalog.find(item => item.key === module);
  if (entry) return { name: entry.title, icon: entry.icon, color: entry.color, tint: entry.tint, entry };
  const extra = extraModules[module] ?? extraModules.other!;
  return { ...extra, color: mobileTheme.colors.primaryDeep, tint: mobileTheme.colors.primarySoft };
}

type ActivityRowProps = {
  item: DayActivity;
  /** Plansız kayıtlarda "Ekstra" etiketi gösterilir. */
  extra?: boolean;
  /** Bir planın altında, girintili ve küçük gösterim. */
  nested?: boolean;
};

/** Alan kaydı satırı: saat, alan ikonu, başlık ve ayrıntı. Dokununca ilgili alan ekranı açılır. */
export function ActivityRow({ item, extra = false, nested = false }: ActivityRowProps) {
  const meta = metaFor(item.module);
  const time = formatTimeOfDay(item.occurredAt);
  const parts = [meta.name, item.durationMinutes > 0 ? formatDuration(item.durationMinutes) : "", item.detail ?? ""].filter(Boolean);
  const entry = meta.entry;
  const content = (
    <>
      <Text style={styles.time}>{time}</Text>
      <View style={[styles.icon, nested && styles.iconNested, { backgroundColor: meta.tint }]}>
        <Ionicons name={meta.icon} size={nested ? 16 : 20} color={meta.color} />
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>
          {item.title}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {parts.join(" · ")}
        </Text>
      </View>
      {extra ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Ekstra</Text>
        </View>
      ) : null}
      {entry ? <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} /> : null}
    </>
  );
  const label = `${time} ${item.title}, ${parts.join(", ")}${extra ? ", ekstra kayıt" : ""}`;
  const rowStyle = [styles.row, nested && styles.rowNested];
  if (!entry) {
    return (
      <View style={rowStyle} accessible accessibilityLabel={label}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={`${meta.name} ekranını aç`}
      onPress={() => router.push(entry.route)}
      style={({ pressed }) => [...rowStyle, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  row: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  rowNested: { minHeight: mobileTheme.touchTarget.min, paddingLeft: 56, gap: 10, paddingVertical: 2 },
  pressed: { opacity: 0.7 },
  time: {
    width: 44,
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  icon: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: mobileTheme.radius.md },
  iconNested: { width: 32, height: 32 },
  copy: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  meta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  badgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep },
}));
