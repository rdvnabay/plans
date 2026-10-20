import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { SportSessionDto } from "@personalhub/api-client";
import { addDaysToKey, formatDuration, fromDateKey, isCalendarToday, logicalDayKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { PropertyPill } from "@/components/ui/PropertyPill";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { formatLogDate } from "@/features/modules/shared";
import { useRecordSportSession, useSportsCalendar } from "@/features/sports/api";
import type { PlanPrefill } from "@/features/plan/planKinds";
import { BranchGrid } from "@/features/sports/BranchGrid";
import { branches } from "@/features/sports/branches";
import {
  dayTotalsByBranch,
  DISTANCE_BRANCHES,
  formatKm,
  paceLabel,
  type QuickTemplate,
} from "@/features/sports/sportsStats";
import { mobileTheme, themedStyles } from "@/theme";

type Section = "date" | "duration" | "distance" | "note";

type SportLogFormProps = {
  /** "Tekrarla" kısayolundan gelindiyse branş, süre ve mesafe önceden dolu. */
  template?: QuickTemplate;
  /** Programdan gelindiyse kaydın günü (ör. dün planlı koşu). */
  initialDateKey?: string;
  /** Plandan açıldıysa kayıt plana bağlanır (branş ve süre `template` ile gelir). */
  plan?: PlanPrefill;
  onSaved: (session: SportSessionDto) => void;
};

/**
 * Antrenman kaydı: önce branş (ikonlu döşemeler), sonra plan formundaki gibi haplar — Tarih, Süre, Mesafe, Not.
 * Tekrarlanan antrenmanda tek dokunuşla kaydedilir; koşu/yürüyüşte tempo, bisiklette hız anında görünür.
 */
export function SportLogForm({ template, initialDateKey, plan, onSaved }: SportLogFormProps) {
  const record = useRecordSportSession();
  const todayKey = logicalDayKey(new Date());
  const [branch, setBranch] = useState(template?.branch ?? branches[0]!.name);
  const [minutes, setMinutes] = useState(template?.durationMinutes ?? 30);
  const [distance, setDistance] = useState(template?.distanceKm ?? 0);
  const [dateKey, setDateKey] = useState(initialDateKey && initialDateKey < todayKey ? initialDateKey : todayKey);
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState<Section | null>(template ? null : "duration");
  const [status, setStatus] = useState<Status>(null);
  const hasDistance = DISTANCE_BRANCHES.has(branch);
  const pace = hasDistance ? paceLabel(branch, minutes, distance) : null;
  // Aynı gün aynı branşta önceki kayıtlar: yeni kayıtla birlikte toplam gösterilir (ör. sabah + akşam koşusu).
  const month = useSportsCalendar(monthOf(dateKey));
  const previous =
    dayTotalsByBranch(month.data?.days.flatMap(day => day.sessions) ?? [], dateKey).find(
      item => item.branch === branch
    ) ?? null;
  const newDistance = hasDistance ? distance : 0;
  const totalMinutes = (previous?.minutes ?? 0) + minutes;
  const totalDistance = Math.round(((previous?.distanceKm ?? 0) + newDistance) * 100) / 100;
  const totalPace = hasDistance ? paceLabel(branch, totalMinutes, totalDistance) : null;
  const totalsLabel = previous
    ? `${branch}: daha önce ${formatAmount(previous.minutes, previous.distanceKm)}, bu kayıt ${formatAmount(minutes, newDistance)}, toplam ${formatAmount(totalMinutes, totalDistance)}`
    : "";

  const toggle = (section: Section) => setExpanded(current => (current === section ? null : section));

  const save = () => {
    setStatus(null);
    record.mutate(
      {
        branch,
        durationMinutes: minutes,
        ...(hasDistance && distance > 0 ? { distanceKm: distance } : {}),
        ...(note.trim() ? { notes: note.trim() } : {}),
        sessionDate: (isCalendarToday(dateKey) ? new Date() : fromDateKey(dateKey)).toISOString(),
        ...(plan ? { planBlockId: plan.blockId } : {}),
      },
      {
        onSuccess: onSaved,
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Antrenman kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <BranchGrid value={branch} onChange={setBranch} />

      <View style={styles.pills}>
        <PropertyPill
          icon="calendar-outline"
          label="Tarih"
          value={formatLogDate(dateKey, todayKey)}
          expanded={expanded === "date"}
          onPress={() => toggle("date")}
        />
        <PropertyPill
          icon="time-outline"
          label="Süre"
          value={formatDuration(minutes)}
          expanded={expanded === "duration"}
          onPress={() => toggle("duration")}
        />
        {hasDistance ? (
          <PropertyPill
            icon="navigate-outline"
            label="Mesafe"
            value={distance > 0 ? formatKm(distance) : "Mesafe ekle"}
            expanded={expanded === "distance"}
            empty={distance === 0}
            onPress={() => toggle("distance")}
          />
        ) : null}
        <PropertyPill
          icon="create-outline"
          label="Not"
          value={note.trim() || "Not ekle"}
          expanded={expanded === "note"}
          empty={!note.trim()}
          onPress={() => toggle("note")}
        />
      </View>

      {expanded === "date" ? (
        <View style={styles.chips}>
          <Chip label="Bugün" selected={dateKey === todayKey} onPress={() => setDateKey(todayKey)} />
          <Chip
            label="Dün"
            selected={dateKey === addDaysToKey(todayKey, -1)}
            onPress={() => setDateKey(addDaysToKey(todayKey, -1))}
          />
          <Chip
            label="2 gün önce"
            selected={dateKey === addDaysToKey(todayKey, -2)}
            onPress={() => setDateKey(addDaysToKey(todayKey, -2))}
          />
        </View>
      ) : null}
      {expanded === "duration" ? (
        <NumberStepper
          label="Süre"
          unit="dk"
          value={minutes}
          onChange={setMinutes}
          step={5}
          min={5}
          max={600}
          presets={[15, 30, 45, 60, 90]}
        />
      ) : null}
      {expanded === "distance" && hasDistance ? (
        <NumberStepper
          label="Mesafe"
          unit="km"
          value={distance}
          onChange={setDistance}
          step={0.5}
          max={300}
          presets={branch === "Bisiklet" ? [10, 20, 40] : branch === "Yüzme" ? [0.5, 1, 2] : [3, 5, 10]}
          format={value => value.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}
          hint={pace ?? undefined}
        />
      ) : null}
      {expanded === "note" ? (
        <TextInput
          accessibilityLabel="Not"
          value={note}
          onChangeText={setNote}
          maxLength={200}
          multiline
          placeholder="ör. Interval 6×400 m, sağ diz biraz ağrıdı"
          placeholderTextColor={mobileTheme.colors.textMuted}
          style={styles.note}
        />
      ) : null}

      {previous ? (
        <View style={styles.totals} accessible accessibilityLiveRegion="polite" accessibilityLabel={totalsLabel}>
          <TotalsRow
            label={`${formatLogDate(dateKey, todayKey)} daha önce${previous.count > 1 ? ` (${previous.count} kez)` : ""}`}
            value={formatAmount(previous.minutes, previous.distanceKm)}
          />
          <TotalsRow label="Bu kayıt" value={`+ ${formatAmount(minutes, newDistance)}`} />
          <View style={styles.totalsDivider} />
          <TotalsRow label={`${branch} toplamı`} value={formatAmount(totalMinutes, totalDistance)} strong />
          {totalPace ? <Text style={styles.summaryPace}>Ortalama {totalPace}</Text> : null}
        </View>
      ) : (
        <View style={styles.summary} accessibilityLiveRegion="polite">
          <Text style={styles.summaryText}>
            {branch} · {formatDuration(minutes)}
            {hasDistance && distance > 0 ? ` · ${formatKm(distance)}` : ""}
          </Text>
          {pace ? <Text style={styles.summaryPace}>{pace}</Text> : null}
        </View>
      )}
      <StatusMessage status={status} />
      <Button label="Kaydet" loading={record.isPending} onPress={save} />
    </View>
  );
}

const monthOf = (dateKey: string) => {
  const date = fromDateKey(dateKey);
  return new Date(date.getFullYear(), date.getMonth(), 1, 12);
};

/** "50 dk · 8,5 km" — mesafe yoksa yalnız süre. */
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
  totals: {
    gap: 6,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  totalsRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  totalsLabel: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  totalsValue: { ...mobileTheme.type.label, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  totalsStrong: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  totalsDivider: { height: StyleSheet.hairlineWidth, backgroundColor: mobileTheme.colors.border },
  form: { gap: 16 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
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
  summary: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  summaryText: { flex: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  summaryPace: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
}));
