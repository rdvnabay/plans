import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration, formatTimeOfDay, type DayActivity, type DayActivityModule } from "@personalhub/shared";
import { DeleteConfirmRow } from "@/components/ui/DeleteConfirmRow";
import { IconButton } from "@/components/ui/IconButton";
import { canDeleteActivity } from "@/features/activity/activityRecords";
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
  /** Bir planın altında, girintili ve küçük gösterim. */
  nested?: boolean;
  /** Verilirse satır dokunulabilir olur (ayrıntı paneli); verilmezse salt okunur gösterilir. */
  onPress?: (item: DayActivity) => void;
  /** Verilirse ve kaydın silme yolu varsa sağda çöp kutusu çıkar; silme satır içinde onaylanır. */
  onDelete?: (item: DayActivity) => void;
};

/**
 * Alan kaydı satırı: saat, alan ikonu, başlık ve ayrıntı. Dokununca kaydın ayrıntı paneli açılır; plan satırı
 * gibi sağdaki çöp kutusuyla onaylı silinir.
 */
export function ActivityRow({ item, nested = false, onPress, onDelete }: ActivityRowProps) {
  const [confirming, setConfirming] = useState(false);
  const meta = metaFor(item.module);
  const deletable = onDelete !== undefined && canDeleteActivity(item);

  if (confirming && deletable) {
    return (
      <DeleteConfirmRow
        title={item.title}
        label={`${item.title} kaydını sil`}
        onCancel={() => setConfirming(false)}
        onConfirm={() => onDelete(item)}
        style={nested && styles.confirmNested}
      />
    );
  }

  const time = formatTimeOfDay(item.occurredAt);
  const parts = [
    meta.name,
    item.durationMinutes > 0 ? formatDuration(item.durationMinutes) : "",
    item.detail ?? "",
  ].filter(Boolean);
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
    </>
  );
  const label = `${time} ${item.title}, ${parts.join(", ")}`;
  const rowStyle = [styles.row, nested && styles.rowNested, deletable && styles.rowFill];
  const row = onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Kaydın ayrıntılarını açar"
      onPress={() => onPress(item)}
      style={({ pressed }) => [...rowStyle, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={rowStyle} accessible accessibilityLabel={label}>
      {content}
    </View>
  );
  if (!deletable) return row;
  return (
    <View style={styles.withDelete}>
      {row}
      <IconButton
        icon="trash-outline"
        label={`${item.title} kaydını sil`}
        variant="plain"
        onPress={() => setConfirming(true)}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  row: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  rowNested: { minHeight: mobileTheme.touchTarget.min, paddingLeft: 56, gap: 10, paddingVertical: 2 },
  rowFill: { flex: 1 },
  withDelete: { flexDirection: "row", alignItems: "center" },
  // Plan altındaki kaydın onayı kaydın girintisinden başlar.
  confirmNested: { marginLeft: 56 },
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
}));
