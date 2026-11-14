import { Pressable, StyleSheet, Text, View } from "react-native";
import type { MockExamDto } from "@personalhub/api-client";
import {
  activityLevel,
  formatAccuracy,
  formatDuration,
  formatDurationCompact,
  fromDateKey,
  type CalendarWeek,
  type ExamActivityDay,
  type StudySession,
} from "@personalhub/shared";
import { formatNet } from "@/features/exams/api";
import { dayKeyOf, formatDayTitle } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
/** Seviye → birincil rengin yoğunluğu; 3. seviyede metin beyaza döner. */
const levelOpacity = [0, 0.16, 0.42, 1] as const;
/** Bu sayıdan çok haftada hücreler küçülür ve gün numarası gizlenir. */
const COMPACT_AFTER_WEEKS = 6;

type PeriodHeatmapProps = {
  weeks: CalendarWeek[];
  activity: Readonly<Record<string, ExamActivityDay>>;
  sessions: readonly StudySession[];
  mocks: readonly MockExamDto[];
  selectedDate: string;
  onSelect: (dateKey: string) => void;
};

/**
 * Seçili dönemin takvimi: satırlar hafta, sütunlar gün. Grafik ve tabloyla aynı dönemi gösterir;
 * güne dokununca ayrıntısı aynı kartın altında açılır.
 */
export function PeriodHeatmap({ weeks, activity, sessions, mocks, selectedDate, onSelect }: PeriodHeatmapProps) {
  const compact = weeks.length > COMPACT_AFTER_WEEKS;
  const mockDays = new Set(mocks.map(mock => dayKeyOf(mock.takenAt)));
  const day = activity[selectedDate];
  const daySessions = sessions.filter(session => dayKeyOf(session.createdAt) === selectedDate);
  const dayMocks = mocks.filter(mock => dayKeyOf(mock.takenAt) === selectedDate);
  const dayTotals = daySessions.reduce(
    (sum, session) => ({
      correct: sum.correct + (session.correctCount ?? 0),
      incorrect: sum.incorrect + (session.incorrectCount ?? 0),
    }),
    { correct: 0, incorrect: 0 }
  );

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.weekLabel} />
        {weekdays.map(name => (
          <Text key={name} style={styles.weekday}>
            {name}
          </Text>
        ))}
      </View>
      {weeks.map(week => (
        <View key={week.start} style={styles.row}>
          <Text numberOfLines={1} style={[styles.weekLabel, styles.weekLabelText]}>
            {fromDateKey(week.start).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
          </Text>
          {week.days.map(({ key, inRange }) => {
            const level = inRange ? activityLevel(activity[key]) : 0;
            const selected = key === selectedDate;
            const entry = activity[key];
            return (
              <View key={key} style={[styles.cell, compact ? styles.cellCompact : styles.cellLarge]}>
                {inRange ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${formatDayTitle(key)}: ${entry ? `${entry.questions} soru, ${entry.minutes} dakika` : "kayıt yok"}${mockDays.has(key) ? ", deneme var" : ""}`}
                    accessibilityState={{ selected }}
                    hitSlop={compact ? 6 : 2}
                    onPress={() => onSelect(key)}
                    style={[styles.day, selected && styles.selected]}
                  >
                    <View style={[styles.fill, { opacity: levelOpacity[level] }]} />
                    {!compact ? (
                      <Text style={[styles.dayNumber, level > 0 && styles.dayActive, level === 3 && styles.dayStrong]}>
                        {fromDateKey(key).getDate()}
                      </Text>
                    ) : null}
                    {mockDays.has(key) ? <View style={[styles.mark, level === 3 && styles.markOnStrong]} /> : null}
                  </Pressable>
                ) : (
                  <View style={[styles.day, styles.outside]} />
                )}
              </View>
            );
          })}
        </View>
      ))}

      <View style={styles.legend}>
        <Text style={styles.muted}>Az</Text>
        {levelOpacity.map((opacity, index) => (
          <View key={index} style={styles.swatch}>
            <View style={[styles.fill, { opacity }]} />
          </View>
        ))}
        <Text style={styles.muted}>Çok</Text>
        <View style={styles.legendMark}>
          <View style={styles.markStatic} />
          <Text style={styles.muted}>Deneme</Text>
        </View>
      </View>

      <View style={styles.detail} accessibilityLiveRegion="polite">
        <Text style={styles.detailTitle}>{formatDayTitle(selectedDate)}</Text>
        {day ? (
          <Text style={styles.detailSummary}>
            {day.questions} soru · {formatDurationCompact(day.minutes)}
            {dayTotals.correct + dayTotals.incorrect > 0
              ? ` · ${formatAccuracy(dayTotals.correct, dayTotals.incorrect)} doğruluk`
              : ""}
          </Text>
        ) : (
          <Text style={styles.muted}>Bu gün kayıt yok.</Text>
        )}
        {dayMocks.map(mock => (
          <View key={mock.id} style={styles.entry}>
            <Text style={styles.entryTitle} numberOfLines={1}>
              {mock.title}
            </Text>
            <Text style={styles.entryValue}>{formatNet(mock.totalNet)} net</Text>
          </View>
        ))}
        {daySessions.map(session => (
          <View key={session.id} style={styles.entry}>
            <Text style={styles.entryTitle} numberOfLines={1}>
              {session.subjectName}
            </Text>
            <Text style={styles.entryValue}>
              {session.totalCount ? `${session.totalCount} soru · ` : ""}
              {formatDuration(session.durationMinutes)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 4 },
  row: { flexDirection: "row", alignItems: "center" },
  weekLabel: { width: 48 },
  weekLabelText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  weekday: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
  cell: { flex: 1, padding: 2 },
  cellLarge: { height: 42 },
  cellCompact: { height: 24 },
  day: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  outside: { backgroundColor: "transparent" },
  selected: { borderColor: mobileTheme.colors.primaryDeep },
  fill: { ...StyleSheet.absoluteFill, backgroundColor: mobileTheme.colors.primary },
  dayNumber: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  dayActive: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.text },
  dayStrong: { color: mobileTheme.colors.onPrimary },
  mark: {
    position: "absolute",
    top: 3,
    right: 3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  markOnStrong: { backgroundColor: mobileTheme.colors.onPrimary },
  legend: { flexDirection: "row", alignItems: "center", gap: 6, paddingTop: 6 },
  swatch: {
    width: 14,
    height: 14,
    overflow: "hidden",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  legendMark: { flexDirection: "row", alignItems: "center", gap: 6, marginLeft: "auto" },
  markStatic: { width: 6, height: 6, borderRadius: 3, backgroundColor: mobileTheme.colors.primaryDeep },
  detail: {
    gap: 6,
    marginTop: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  detailTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textTransform: "capitalize" },
  detailSummary: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  entry: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  entryTitle: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  entryValue: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
