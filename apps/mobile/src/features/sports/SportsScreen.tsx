import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { formatDuration, formatDurationCompact } from "@personalhub/shared";
import { MiniBarChart } from "@/components/MiniBarChart";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { MonthlyCalendar } from "@/components/MonthlyCalendar";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { ListRow } from "@/components/ui/ListRow";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import {
  formatDayTitle,
  formatShortDate,
  periodTitle,
  statsPeriods,
  useMonthSelection,
  type ModuleSection,
  type StatsPeriod,
} from "@/features/modules/shared";
import { useRecordSportSession, useSportsAnalytics, useSportsCalendar, useSportsSummary } from "@/features/sports/api";
import { mobileTheme } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

/** Web uygulamasıyla aynı branş adları (istatistikler branş adına göre gruplanır). */
const branches: { name: string; icon: IconName }[] = [
  { name: "Yürüyüş", icon: "walk-outline" },
  { name: "Koşu", icon: "speedometer-outline" },
  { name: "Fitness / Ağırlık", icon: "barbell-outline" },
  { name: "Bisiklet", icon: "bicycle-outline" },
  { name: "Yüzme", icon: "water-outline" },
  { name: "İp Atlama", icon: "pulse-outline" },
  { name: "Yoga / Esneme", icon: "body-outline" },
  { name: "Dövüş Sanatları", icon: "hand-left-outline" },
  { name: "Basketbol", icon: "basketball-outline" },
  { name: "Futbol", icon: "football-outline" },
];

const sections = [
  { value: "log", label: "Kaydet" },
  { value: "history", label: "Geçmiş" },
  { value: "stats", label: "İstatistik" },
] as const;

function iconFor(branch: string): IconName {
  return branches.find(item => item.name === branch)?.icon ?? "fitness-outline";
}

export function SportsScreen() {
  const [section, setSection] = useState<ModuleSection>("log");
  const summary = useSportsSummary();

  return (
    <Screen>
      <ScreenHeader showBack title="Spor" subtitle="Antrenmanını birkaç dokunuşla kaydet." />
      <QueryState query={summary} loadingText="Antrenmanların yükleniyor…">
        {data => (
          <StatRow>
            <StatTile label="Bu hafta" value={formatDurationCompact(data.currentWeekMinutes)} />
            <StatTile label="Seans" value={String(data.totalSessions)} />
            <StatTile label="Seri" value={`${data.streakDays} gün`} />
          </StatRow>
        )}
      </QueryState>
      <SegmentedControl options={sections} value={section} onChange={setSection} />
      {section === "log" ? <LogSection /> : section === "history" ? <HistorySection /> : <StatsSection />}
    </Screen>
  );
}

function LogSection() {
  const summary = useSportsSummary();
  const record = useRecordSportSession();
  const [branch, setBranch] = useState("Yürüyüş");
  const [minutes, setMinutes] = useState(30);
  const [distance, setDistance] = useState(0);
  const [status, setStatus] = useState<Status>(null);

  const save = () => {
    setStatus(null);
    record.mutate(
      { branch, durationMinutes: minutes, distanceKm: distance > 0 ? distance : undefined },
      {
        onSuccess: () => {
          setStatus({ tone: "success", text: `${branch} · ${formatDuration(minutes)} kaydedildi.` });
          setDistance(0);
        },
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Antrenman kaydedilemedi.") }),
      }
    );
  };

  return (
    <>
      <Card>
        <SectionHeader title="Antrenman ekle" />
        <View style={styles.chips}>
          {branches.map(item => (
            <Chip
              key={item.name}
              icon={item.icon}
              label={item.name}
              selected={branch === item.name}
              onPress={() => setBranch(item.name)}
            />
          ))}
        </View>
        <NumberStepper label="Süre" unit="dk" value={minutes} onChange={setMinutes} step={5} min={5} max={600} presets={[15, 30, 45, 60]} />
        <NumberStepper
          label="Mesafe (isteğe bağlı)"
          unit="km"
          value={distance}
          onChange={setDistance}
          step={0.5}
          max={300}
          format={value => value.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}
        />
        <StatusMessage status={status} />
        <Button label="Antrenmanı kaydet" loading={record.isPending} onPress={save} />
      </Card>

      {summary.data?.recentSessions.length ? (
        <Card>
          <SectionHeader title="Son antrenmanlar" />
          {summary.data.recentSessions.slice(0, 5).map(session => (
            <ListRow
              key={session.id}
              icon={iconFor(session.branch)}
              title={session.branch}
              subtitle={`${formatShortDate(session.sessionDate)}${session.distanceKm ? ` · ${session.distanceKm} km` : ""}`}
              trailing={<Text style={styles.value}>{formatDuration(session.durationMinutes)}</Text>}
            />
          ))}
        </Card>
      ) : null}
    </>
  );
}

function HistorySection() {
  const { month, setMonth, selectedDate, setSelectedDate } = useMonthSelection();
  const calendar = useSportsCalendar(month);
  return (
    <QueryState query={calendar} loadingText="Takvim yükleniyor…">
      {data => {
        const values = Object.fromEntries(data.days.filter(day => day.sessionCount > 0).map(day => [day.date.slice(0, 10), day.totalMinutes]));
        const selectedDay = data.days.find(day => day.date.slice(0, 10) === selectedDate);
        return (
          <>
            <StatRow>
              <StatTile label="Bu ay" value={formatDurationCompact(data.totalMonthMinutes)} />
              <StatTile label="Antrenman" value={String(data.totalMonthSessions)} />
            </StatRow>
            <MonthlyCalendar month={month} values={values} selectedDate={selectedDate} onSelect={setSelectedDate} onMonthChange={setMonth} valueLabel="dakika" />
            <Card>
              <SectionHeader title={formatDayTitle(selectedDate)} />
              {selectedDay?.sessions.length ? (
                selectedDay.sessions.map(session => (
                  <ListRow
                    key={session.id}
                    icon={iconFor(session.branch)}
                    title={session.branch}
                    subtitle={session.distanceKm ? `${session.distanceKm} km` : undefined}
                    trailing={<Text style={styles.value}>{formatDuration(session.durationMinutes)}</Text>}
                  />
                ))
              ) : (
                <Text style={styles.muted}>Bu gün antrenman yok.</Text>
              )}
            </Card>
          </>
        );
      }}
    </QueryState>
  );
}

function StatsSection() {
  const [period, setPeriod] = useState<StatsPeriod>("weekly");
  const analytics = useSportsAnalytics(period, true);
  return (
    <>
      <SegmentedControl options={statsPeriods} value={period} onChange={setPeriod} />
      <QueryState query={analytics} loadingText="İstatistikler hesaplanıyor…">
        {data => (
          <>
            <StatRow>
              <StatTile label={`${periodTitle(period)} süre`} value={formatDurationCompact(data.totalMinutes)} />
              <StatTile label="Seans" value={String(data.totalSessions)} />
              <StatTile label="Aktif gün" value={String(data.activeDays)} />
            </StatRow>
            <Card>
              <SectionHeader title="Hareket süresi" />
              <MiniBarChart items={data.periods.map(item => ({ label: item.periodLabel, value: item.totalMinutes }))} formatValue={value => `${value} dk`} />
            </Card>
            <Card>
              <SectionHeader title="Branşlar" />
              {data.branchBreakdown.length ? (
                data.branchBreakdown.map(item => (
                  <View key={item.branch} style={styles.breakdown}>
                    <View style={styles.breakdownHeading}>
                      <Text style={styles.breakdownName}>{item.branch}</Text>
                      <Text style={styles.value}>
                        {formatDuration(item.totalMinutes)} · {item.sessionCount} seans
                      </Text>
                    </View>
                    <ProgressBar value={item.percentage / 100} label={`${item.branch} payı yüzde ${Math.round(item.percentage)}`} />
                  </View>
                ))
              ) : (
                <Text style={styles.muted}>Bu dönemde antrenman yok.</Text>
              )}
            </Card>
          </>
        )}
      </QueryState>
    </>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  value: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  breakdown: { gap: 6 },
  breakdownHeading: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  breakdownName: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
});
