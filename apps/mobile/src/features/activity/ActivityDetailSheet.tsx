import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { formatDuration, formatTarget, formatTimeOfDay, minutesOfIso, type DayActivity } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Sheet } from "@/components/ui/Sheet";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { TimeStepper } from "@/components/ui/TimeStepper";
import { metaFor } from "@/features/activity/ActivityRow";
import { canDeleteActivity, canEditDuration, type ActivityChange } from "@/features/activity/activityRecords";
import { mobileTheme, themedStyles } from "@/theme";

type ActivityDetailSheetProps = {
  target: DayActivity | null;
  onClose: () => void;
  /** Değişikliği sunucuya yazar; hata fırlatırsa mesajı panelde gösterilir. */
  onSave: (item: DayActivity, change: ActivityChange) => Promise<void>;
  /** Silmeyi başlatır; ekran "Geri al" bildirimi gösterir. */
  onDelete: (item: DayActivity) => void;
};

/**
 * Akıştaki bir kayda dokununca açılan panel: kullanıcı ekrandan ayrılmadan kaydın tamamını görür,
 * düzeltir ya da siler. Alanın ekranına gitmek ikincil bağlantı olarak en altta kalır.
 */
export function ActivityDetailSheet({ target, onClose, onSave, onDelete }: ActivityDetailSheetProps) {
  return (
    <Sheet visible={target !== null} title={target?.title ?? ""} onClose={onClose}>
      {target ? (
        <ActivityDetailBody
          key={`${target.module}-${target.id}`}
          item={target}
          onClose={onClose}
          onSave={onSave}
          onDelete={onDelete}
        />
      ) : null}
    </Sheet>
  );
}

function ActivityDetailBody({ item, onClose, onSave, onDelete }: Omit<ActivityDetailSheetProps, "target"> & { item: DayActivity }) {
  const [editing, setEditing] = useState(false);
  const meta = metaFor(item.module);
  const entry = meta.entry;

  if (editing) {
    return (
      <ActivityEditForm
        item={item}
        onCancel={() => setEditing(false)}
        onSave={change => onSave(item, change)}
      />
    );
  }

  const rows: { label: string; value: string }[] = [
    { label: "Saat", value: formatTimeOfDay(item.occurredAt) },
    ...(item.durationMinutes > 0 ? [{ label: "Süre", value: formatDuration(item.durationMinutes) }] : []),
    ...(item.amount ? [{ label: "Miktar", value: formatTarget(item.amount) }] : []),
    ...(item.detail ? [{ label: "Ayrıntı", value: item.detail }] : []),
  ];

  return (
    <View style={styles.body}>
      <View style={styles.module}>
        <View style={[styles.icon, { backgroundColor: meta.tint }]}>
          <Ionicons name={meta.icon} size={20} color={meta.color} />
        </View>
        <Text style={styles.moduleName}>{meta.name}</Text>
      </View>

      <View style={styles.rows}>
        {rows.map(row => (
          <View key={row.label} style={styles.row} accessible accessibilityLabel={`${row.label}: ${row.value}`}>
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Text style={styles.rowValue}>{row.value}</Text>
          </View>
        ))}
      </View>

      <Button
        label="Düzenle"
        onPress={() => {
          setEditing(true);
          // Panel içeriği yerinde değiştiği için ekran okuyucuya duyurulur.
          AccessibilityInfo.announceForAccessibility("Kayıt düzenleniyor");
        }}
      />
      {canDeleteActivity(item) ? <Button label="Sil" variant="danger" onPress={() => onDelete(item)} /> : null}

      {entry ? (
        <Pressable
          accessibilityRole="link"
          accessibilityHint={`${meta.name} ekranını açar`}
          onPress={() => {
            onClose();
            router.push(entry.route);
          }}
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}
        >
          <Text style={styles.linkText}>{meta.name} alanında gör</Text>
          <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

function ActivityEditForm({ item, onCancel, onSave }: { item: DayActivity; onCancel: () => void; onSave: (change: ActivityChange) => Promise<void> }) {
  const [minuteOfDay, setMinuteOfDay] = useState(() => minutesOfIso(item.occurredAt) ?? 0);
  const [duration, setDuration] = useState(item.durationMinutes);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editsDuration = canEditDuration(item);

  // Yalnız değişen alanlar gönderilir; saate dokunulmadıysa kaydın saniyesi ve tarihi olduğu gibi kalır.
  const save = async () => {
    const occurredAt = new Date(item.occurredAt);
    occurredAt.setHours(Math.floor(minuteOfDay / 60), minuteOfDay % 60);
    const change: ActivityChange = {
      ...(minuteOfDay !== minutesOfIso(item.occurredAt) ? { occurredAt: occurredAt.toISOString() } : {}),
      ...(editsDuration && duration !== item.durationMinutes ? { durationMinutes: duration } : {}),
    };
    if (!Object.keys(change).length) {
      onCancel();
      return;
    }
    // Sunucu kitap kaydının gününü UTC tarihiyle karşılaştırır; gece yarısına yakın saatler başka güne düşer.
    if (item.module === "library" && change.occurredAt && change.occurredAt.slice(0, 10) !== new Date(item.occurredAt).toISOString().slice(0, 10)) {
      setError("Kitap kaydı bu saate taşınamaz; kayıt başka bir güne düşer.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(change);
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : "Kayıt güncellenemedi.");
      setSaving(false);
    }
  };

  return (
    <View style={styles.body}>
      <TimeStepper label="Saat" value={minuteOfDay} onChange={setMinuteOfDay} step={5} />
      {editsDuration ? (
        <NumberStepper label="Süre" unit="dk" value={duration} onChange={setDuration} step={5} min={1} max={24 * 60} presets={[15, 30, 45, 60]} />
      ) : null}
      <StatusMessage status={error ? { tone: "error", text: error } : null} />
      <Button label="Kaydet" loading={saving} onPress={() => void save()} />
      <Button label="Vazgeç" variant="secondary" disabled={saving} onPress={onCancel} />
    </View>
  );
}

const styles = themedStyles(() => ({
  body: { gap: 12 },
  module: { flexDirection: "row", alignItems: "center", gap: 10 },
  icon: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: mobileTheme.radius.md },
  moduleName: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  rows: {
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 12,
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 10 },
  rowLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  rowValue: { flexShrink: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textAlign: "right", fontVariant: ["tabular-nums"] },
  link: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  linkText: { ...mobileTheme.type.label, color: mobileTheme.colors.primary },
  pressed: { opacity: 0.7 },
}));
