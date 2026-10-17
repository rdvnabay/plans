import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { addDaysToKey, fromDateKey, toDateKey } from "@personalhub/shared";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { MonthlyCalendar } from "@/components/MonthlyCalendar";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { StatusMessage } from "@/components/ui/StatusMessage";
import {
  countDone,
  emptyPrayerDay,
  fardKeys,
  prayerKeys,
  prayers,
  usePrayerMonth,
  useSavePrayerDay,
  type PrayerKey,
} from "@/features/islam/api";
import { QuranSection } from "@/features/islam/QuranSection";
import { formatDayTitle } from "@/features/modules/shared";
import { mobileTheme } from "@/theme";

type IslamSection = "day" | "quran" | "calendar";

const sections = [
  { value: "day", label: "Namaz" },
  { value: "quran", label: "Hatim" },
  { value: "calendar", label: "Takvim" },
] as const;

function monthOf(dateKey: string): Date {
  const date = fromDateKey(dateKey);
  return new Date(date.getFullYear(), date.getMonth(), 1, 12);
}

export function IslamScreen() {
  const todayKey = toDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [section, setSection] = useState<IslamSection>("day");
  const month = monthOf(selectedDate);
  const monthQuery = usePrayerMonth(month);
  const save = useSavePrayerDay(month);

  return (
    <Screen>
      <ScreenHeader showBack title="İslami gelişim" subtitle="Namazlarını işaretle, Kur’an hatmini takip et." />
      <SegmentedControl options={sections} value={section} onChange={setSection} />
      {section === "quran" ? (
        <QuranSection />
      ) : (
        <QueryState query={monthQuery} loadingText="Kayıtlar yükleniyor…">
          {days => {
            const stored = days.find(item => item.date.slice(0, 10) === selectedDate);
            const day = stored
              ? { ...emptyPrayerDay(selectedDate), ...stored, date: selectedDate }
              : emptyPrayerDay(selectedDate);
            const toggle = (key: PrayerKey) => save.mutate({ ...day, [key]: !day[key] });

            if (section === "calendar") {
              const values = Object.fromEntries(days.map(item => [item.date.slice(0, 10), countDone(item)]));
              const fardTotal = days.reduce((total, item) => total + countDone(item, fardKeys), 0);
              return (
                <>
                  <StatRow>
                    <StatTile label="Kayıtlı gün" value={String(days.length)} />
                    <StatTile label="Kılınan farz" value={String(fardTotal)} />
                  </StatRow>
                  <MonthlyCalendar
                    month={month}
                    values={values}
                    selectedDate={selectedDate}
                    onSelect={date => {
                      setSelectedDate(date);
                      setSection("day");
                    }}
                    onMonthChange={next => setSelectedDate(toDateKey(next))}
                    valueLabel="işaret"
                  />
                  <Text style={styles.muted}>Bir güne dokunarak o günün kayıtlarını açabilirsin.</Text>
                </>
              );
            }

            const fardDone = countDone(day, fardKeys);
            const allDone = countDone(day);
            return (
              <>
                <View style={styles.dayNav}>
                  <IconButton
                    icon="chevron-back"
                    label="Önceki gün"
                    variant="plain"
                    onPress={() => setSelectedDate(addDaysToKey(selectedDate, -1))}
                  />
                  <View style={styles.dayTitleBox}>
                    <Text style={styles.dayTitle}>
                      {selectedDate === todayKey ? "Bugün" : formatDayTitle(selectedDate)}
                    </Text>
                    {selectedDate !== todayKey ? (
                      <Chip label="Bugüne dön" onPress={() => setSelectedDate(todayKey)} />
                    ) : null}
                  </View>
                  <IconButton
                    icon="chevron-forward"
                    label="Sonraki gün"
                    variant="plain"
                    disabled={selectedDate >= todayKey}
                    onPress={() => setSelectedDate(addDaysToKey(selectedDate, 1))}
                  />
                </View>

                <Card>
                  <View style={styles.progressHeading}>
                    <Text style={styles.bigNumber}>{fardDone}/5</Text>
                    <Text style={styles.progressText}>
                      farz · toplam {allDone}/{prayerKeys.length} işaret
                    </Text>
                  </View>
                  <ProgressBar
                    value={allDone / prayerKeys.length}
                    label={`Günün ibadet işaretleri: ${allDone} / ${prayerKeys.length}`}
                  />
                </Card>

                <Card>
                  {prayers.map((prayer, index) => (
                    <View key={prayer.title} style={[styles.prayerRow, index > 0 && styles.prayerDivider]}>
                      <Text style={styles.prayerName}>{prayer.title}</Text>
                      <View style={styles.parts}>
                        {prayer.parts.map(part => (
                          <Chip
                            key={part.key}
                            label={part.label}
                            icon={day[part.key] ? "checkmark" : undefined}
                            selected={day[part.key]}
                            onPress={() => toggle(part.key)}
                          />
                        ))}
                      </View>
                    </View>
                  ))}
                </Card>
                {save.isError ? (
                  <StatusMessage
                    status={{
                      tone: "error",
                      text: getMutationError(save.error, "Kayıt kaydedilemedi; işaret geri alındı."),
                    }}
                  />
                ) : null}
                <Text style={styles.muted}>Geçmiş bir günü sol okla açıp sonradan da işaretleyebilirsin.</Text>
              </>
            );
          }}
        </QueryState>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  dayNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginHorizontal: -8 },
  dayTitleBox: { flex: 1, alignItems: "center", gap: 6 },
  dayTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    textAlign: "center",
    textTransform: "capitalize",
  },
  progressHeading: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  bigNumber: { ...mobileTheme.type.display, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  progressText: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  prayerRow: { gap: 10, paddingVertical: 10 },
  prayerDivider: { borderTopWidth: 1, borderTopColor: mobileTheme.colors.border },
  prayerName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  parts: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
});
