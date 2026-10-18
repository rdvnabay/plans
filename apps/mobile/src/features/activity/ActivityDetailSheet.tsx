import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { formatDuration, formatTarget, formatTimeOfDay, minutesOfIso, type DayActivity } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Sheet } from "@/components/ui/Sheet";
import { TimeStepper } from "@/components/ui/TimeStepper";
import { metaFor } from "@/features/activity/ActivityRow";
import { activityEditsActions, type ActivityPatch } from "@/features/activity/activityEditsStore";
import { mobileTheme, themedStyles } from "@/theme";

/** `planTitle`: kaydın bağlı olduğu (ya da karşıladığı) planın başlığı. */
export type ActivityDetailTarget = { item: DayActivity; planTitle?: string };

type ActivityDetailSheetProps = {
  target: ActivityDetailTarget | null;
  onClose: () => void;
  /** Kayıt düzenlendi; mesaj bildirimde, `undo` "Geri al"da kullanılır. */
  onSaved: (message: string, undo: () => void) => void;
  /** Kayıt silindi; ekran "Geri al" bildirimi gösterir. */
  onDeleted: (item: DayActivity) => void;
};

/**
 * Akıştaki bir kayda dokununca açılan panel: kullanıcı ekrandan ayrılmadan kaydın tamamını görür,
 * düzeltir ya da siler. Alanın ekranına gitmek ikincil bağlantı olarak en altta kalır.
 */
export function ActivityDetailSheet({ target, onClose, onSaved, onDeleted }: ActivityDetailSheetProps) {
  return (
    <Sheet visible={target !== null} title={target?.item.title ?? ""} onClose={onClose}>
      {target ? (
        <ActivityDetailBody
          key={`${target.item.module}-${target.item.id}`}
          target={target}
          onClose={onClose}
          onSaved={onSaved}
          onDeleted={onDeleted}
        />
      ) : null}
    </Sheet>
  );
}

function ActivityDetailBody({ target, onClose, onSaved, onDeleted }: Omit<ActivityDetailSheetProps, "target"> & { target: ActivityDetailTarget }) {
  const { item, planTitle } = target;
  const [editing, setEditing] = useState(false);
  const meta = metaFor(item.module);
  const entry = meta.entry;

  if (editing) {
    return (
      <ActivityEditForm
        item={item}
        onCancel={() => setEditing(false)}
        onSave={patch => onSaved(`“${item.title}” güncellendi.`, activityEditsActions.update(item, patch))}
      />
    );
  }

  const rows: { label: string; value: string }[] = [
    { label: "Saat", value: formatTimeOfDay(item.occurredAt) },
    ...(item.durationMinutes > 0 ? [{ label: "Süre", value: formatDuration(item.durationMinutes) }] : []),
    ...(item.amount ? [{ label: "Miktar", value: formatTarget(item.amount) }] : []),
    ...(item.detail ? [{ label: "Ayrıntı", value: item.detail }] : []),
    { label: "Plan", value: planTitle ?? "Plansız (ekstra)" },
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
      <Button
        label="Sil"
        variant="danger"
        onPress={() => {
          activityEditsActions.remove(item);
          onDeleted(item);
        }}
      />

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

      <Text style={styles.hint}>Deneme sürümü: değişiklikler yalnız Bugün akışında görünür, sunucuya gönderilmez ve uygulama kapanınca kaybolur.</Text>
    </View>
  );
}

function ActivityEditForm({ item, onCancel, onSave }: { item: DayActivity; onCancel: () => void; onSave: (patch: ActivityPatch) => void }) {
  const [minuteOfDay, setMinuteOfDay] = useState(() => minutesOfIso(item.occurredAt) ?? 0);
  const [duration, setDuration] = useState(item.durationMinutes);
  const [amount, setAmount] = useState(item.amount?.value ?? 0);

  // Yalnız değişen alanlar yazılır; saate dokunulmadıysa kaydın saniyesi ve tarihi olduğu gibi kalır.
  const save = () => {
    const occurredAt = new Date(item.occurredAt);
    occurredAt.setHours(Math.floor(minuteOfDay / 60), minuteOfDay % 60);
    onSave({
      ...(minuteOfDay !== minutesOfIso(item.occurredAt) ? { occurredAt: occurredAt.toISOString() } : {}),
      ...(duration !== item.durationMinutes ? { durationMinutes: duration } : {}),
      ...(item.amount && amount !== item.amount.value ? { amount: { ...item.amount, value: amount } } : {}),
    });
  };

  return (
    <View style={styles.body}>
      <TimeStepper label="Saat" value={minuteOfDay} onChange={setMinuteOfDay} step={5} />
      <NumberStepper label="Süre" unit="dk" value={duration} onChange={setDuration} step={5} max={24 * 60} presets={[15, 30, 45, 60]} />
      {item.amount ? (
        <NumberStepper label="Miktar" value={amount} min={1} onChange={setAmount} hint={formatTarget({ unit: item.amount.unit, value: amount })} />
      ) : null}
      <Button label="Kaydet" onPress={save} />
      <Button label="Vazgeç" variant="secondary" onPress={onCancel} />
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
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));
