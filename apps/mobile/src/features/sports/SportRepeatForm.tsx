import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { SportSessionDto } from "@personalhub/api-client";
import { formatDuration } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { PropertyPill } from "@/components/ui/PropertyPill";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { useUpdateSportSession } from "@/features/sports/api";
import { iconFor } from "@/features/sports/branches";
import { DISTANCE_BRANCHES, formatKm, paceLabel } from "@/features/sports/sportsStats";
import { mobileTheme, themedStyles } from "@/theme";

type Section = "duration" | "distance" | "note";

const MAX_MINUTES = 1440;

type SportRepeatFormProps = {
  /** Güncellenecek kayıt (o branşın bugünkü son kaydı). */
  session: SportSessionDto;
  /** `previous`: güncellemeden önceki hali ("Geri al" için). */
  onSaved: (session: SportSessionDto, previous: SportSessionDto) => void;
};

/**
 * "Tekrar": seçilen branşın bugünkü kaydına ek tur ekler. Branş değiştirilemez ve yeni kayıt açılmaz;
 * girilen süre/mesafe var olan kayda eklenir, panel mevcut + eklenen = yeni toplamı gösterir.
 */
export function SportRepeatForm({ session, onSaved }: SportRepeatFormProps) {
  const update = useUpdateSportSession();
  const branch = session.branch;
  const hasDistance = DISTANCE_BRANCHES.has(branch);
  const currentDistance = session.distanceKm ?? 0;
  const [minutes, setMinutes] = useState(Math.min(session.durationMinutes, MAX_MINUTES - session.durationMinutes) || 5);
  const [distance, setDistance] = useState(hasDistance ? currentDistance : 0);
  const [note, setNote] = useState(session.notes ?? "");
  const [expanded, setExpanded] = useState<Section | null>(null);
  const [status, setStatus] = useState<Status>(null);

  const addedDistance = hasDistance ? distance : 0;
  const totalMinutes = Math.min(session.durationMinutes + minutes, MAX_MINUTES);
  const totalDistance = Math.round((currentDistance + addedDistance) * 100) / 100;
  const totalPace = hasDistance ? paceLabel(branch, totalMinutes, totalDistance) : null;
  const toggle = (section: Section) => setExpanded(current => (current === section ? null : section));

  const save = () => {
    setStatus(null);
    update.mutate(
      {
        id: session.id,
        payload: {
          branch,
          durationMinutes: totalMinutes,
          distanceKm: totalDistance > 0 ? totalDistance : session.distanceKm,
          caloriesBurned: session.caloriesBurned,
          notes: note.trim() || null,
          sessionDate: session.sessionDate,
        },
      },
      {
        onSuccess: updated => onSaved(updated, session),
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Antrenman güncellenemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <View style={styles.branch} accessible accessibilityLabel={`Branş: ${branch}`}>
        <View style={styles.branchIcon}>
          <Ionicons name={iconFor(branch)} size={24} color={mobileTheme.colors.primaryDeep} />
        </View>
        <Text style={styles.branchName}>{branch}</Text>
      </View>

      <View style={styles.pills}>
        <PropertyPill icon="time-outline" label="Eklenecek süre" value={`+ ${formatDuration(minutes)}`} expanded={expanded === "duration"} onPress={() => toggle("duration")} />
        {hasDistance ? (
          <PropertyPill
            icon="navigate-outline"
            label="Eklenecek mesafe"
            value={distance > 0 ? `+ ${formatKm(distance)}` : "Mesafe ekle"}
            expanded={expanded === "distance"}
            empty={distance === 0}
            onPress={() => toggle("distance")}
          />
        ) : null}
        <PropertyPill icon="create-outline" label="Not" value={note.trim() || "Not ekle"} expanded={expanded === "note"} empty={!note.trim()} onPress={() => toggle("note")} />
      </View>

      {expanded === "duration" ? (
        <NumberStepper
          label="Eklenecek süre"
          unit="dk"
          value={minutes}
          onChange={setMinutes}
          step={5}
          min={5}
          max={Math.max(5, MAX_MINUTES - session.durationMinutes)}
          presets={[15, 30, 45, 60]}
        />
      ) : null}
      {expanded === "distance" && hasDistance ? (
        <NumberStepper
          label="Eklenecek mesafe"
          unit="km"
          value={distance}
          onChange={setDistance}
          step={0.5}
          max={300}
          presets={branch === "Bisiklet" ? [10, 20, 40] : branch === "Yüzme" ? [0.5, 1, 2] : [3, 5, 10]}
          format={value => value.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}
        />
      ) : null}
      {expanded === "note" ? (
        <TextInput
          accessibilityLabel="Not"
          value={note}
          onChangeText={setNote}
          maxLength={200}
          multiline
          placeholder="ör. Akşam ikinci tur"
          placeholderTextColor={mobileTheme.colors.textMuted}
          style={styles.note}
        />
      ) : null}

      <View
        style={styles.totals}
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${branch}: mevcut kayıt ${formatAmount(session.durationMinutes, currentDistance)}, eklenen ${formatAmount(minutes, addedDistance)}, yeni toplam ${formatAmount(totalMinutes, totalDistance)}`}
      >
        <TotalsRow label="Mevcut kayıt" value={formatAmount(session.durationMinutes, currentDistance)} />
        <TotalsRow label="Eklenen" value={`+ ${formatAmount(minutes, addedDistance)}`} />
        <View style={styles.totalsDivider} />
        <TotalsRow label="Yeni toplam" value={formatAmount(totalMinutes, totalDistance)} strong />
        {totalPace ? <Text style={styles.pace}>Ortalama {totalPace}</Text> : null}
      </View>
      <StatusMessage status={status} />
      <Button label="Kaydı güncelle" loading={update.isPending} onPress={save} />
    </View>
  );
}

function formatAmount(minutes: number, distanceKm: number): string {
  return `${formatDuration(minutes)}${distanceKm > 0 ? ` · ${formatKm(distanceKm)}` : ""}`;
}

function TotalsRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.totalsRow}>
      <Text style={[styles.totalsLabel, strong && styles.totalsStrong]}>{label}</Text>
      <Text style={[styles.totalsValue, strong && styles.totalsStrong]}>{value}</Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 16 },
  branch: { flexDirection: "row", alignItems: "center", gap: 12 },
  branchIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  branchName: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  note: {
    minHeight: 72,
    padding: 12,
    textAlignVertical: "top",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  totals: { gap: 6, padding: 12, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surfaceRaised },
  totalsRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  totalsLabel: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  totalsValue: { ...mobileTheme.type.label, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  totalsStrong: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  totalsDivider: { height: StyleSheet.hairlineWidth, backgroundColor: mobileTheme.colors.border },
  pace: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
}));
