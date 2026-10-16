import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import type { ExamSubject, ExamTopic } from "@personalhub/api-client";
import { formatDuration, formatDurationCompact } from "@personalhub/shared";
import { MiniBarChart } from "@/components/MiniBarChart";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { MonthlyCalendar } from "@/components/MonthlyCalendar";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { CompactCounter } from "@/components/ui/CompactCounter";
import { ListRow } from "@/components/ui/ListRow";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import {
  calculateNet,
  examTypes,
  useCreateExamSession,
  useExamAnalytics,
  useExamCurriculum,
  useExamSessions,
  useExamSummary,
  type ExamType,
} from "@/features/exams/api";
import {
  dayKeyOf,
  formatDayTitle,
  periodTitle,
  statsPeriods,
  useMonthSelection,
  type ModuleSection,
  type StatsPeriod,
} from "@/features/modules/shared";
import { mobileTheme } from "@/theme";

const sections = [
  { value: "log", label: "Çalış" },
  { value: "history", label: "Geçmiş" },
  { value: "stats", label: "İstatistik" },
] as const;

const COLLAPSED_TOPIC_COUNT = 6;

export function ExamsScreen() {
  const [examType, setExamType] = useState<ExamType>("tyt");
  const [section, setSection] = useState<ModuleSection>("log");
  const summary = useExamSummary(examType);

  return (
    <Screen>
      <ScreenHeader showBack title="Sınav hazırlığı" subtitle="Ders ve konunu seç, çalışmanı birkaç dokunuşla kaydet." />
      <SegmentedControl options={examTypes} value={examType} onChange={setExamType} />
      <QueryState query={summary} loadingText="İlerlemen yükleniyor…">
        {data => (
          <StatRow>
            <StatTile label="Net" value={data.totalNet.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} />
            <StatTile label="Soru" value={String(data.totalQuestions)} />
            <StatTile label="Süre" value={formatDurationCompact(data.totalMinutes)} />
          </StatRow>
        )}
      </QueryState>
      <SegmentedControl options={sections} value={section} onChange={setSection} />
      {section === "log" ? (
        <StudySection key={examType} examType={examType} />
      ) : section === "history" ? (
        <HistorySection />
      ) : (
        <StatsSection examType={examType} />
      )}
    </Screen>
  );
}

function StudySection({ examType }: { examType: ExamType }) {
  const curriculum = useExamCurriculum(examType);
  const summary = useExamSummary(examType);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [topic, setTopic] = useState<ExamTopic | null>(null);
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [saved, setSaved] = useState<Status>(null);

  return (
    <QueryState query={curriculum} loadingText="Dersler yükleniyor…">
      {subjects => {
        if (subjects.length === 0) return <Text style={styles.muted}>Bu sınav türü için ders bulunamadı.</Text>;
        const subject: ExamSubject = subjects.find(item => item.id === subjectId) ?? subjects[0]!;
        const progress = new Map(summary.data?.topicProgresses.map(item => [item.topicId, item]) ?? []);
        const topics = showAllTopics ? subject.topics : subject.topics.slice(0, COLLAPSED_TOPIC_COUNT);
        return (
          <>
            <Card>
              <SectionHeader title="1. Ders" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {subjects.map(item => (
                  <Chip
                    key={item.id}
                    label={item.name}
                    selected={item.id === subject.id}
                    onPress={() => {
                      setSubjectId(item.id);
                      setTopic(null);
                      setShowAllTopics(false);
                    }}
                  />
                ))}
              </ScrollView>
            </Card>

            <Card>
              <SectionHeader title="2. Konu" />
              <Text style={styles.muted}>Konuya dokun; kayıt paneli açılır.</Text>
              {topics.map(item => {
                const stats = progress.get(item.id);
                return (
                  <ListRow
                    key={item.id}
                    title={item.name}
                    subtitle={stats ? `${stats.totalCount} soru · ${stats.netScore.toFixed(1)} net` : "Henüz kayıt yok"}
                    onPress={() => {
                      setSaved(null);
                      setTopic(item);
                    }}
                    trailing={<Ionicons name="add-circle-outline" size={24} color={mobileTheme.colors.primary} />}
                    accessibilityHint="Bu konu için çalışma kaydı aç"
                  />
                );
              })}
              {subject.topics.length > COLLAPSED_TOPIC_COUNT ? (
                <Button
                  label={showAllTopics ? "Daha az göster" : `Tüm konular (${subject.topics.length})`}
                  variant="secondary"
                  onPress={() => setShowAllTopics(value => !value)}
                />
              ) : null}
            </Card>

            <StatusMessage status={saved} />
            <Sheet visible={topic !== null} title={topic ? topic.name : ""} onClose={() => setTopic(null)}>
              {topic ? (
                <SessionForm
                  key={topic.id}
                  examType={examType}
                  topic={topic}
                  onSaved={message => {
                    setSaved({ tone: "success", text: message });
                    setTopic(null);
                  }}
                />
              ) : null}
            </Sheet>
          </>
        );
      }}
    </QueryState>
  );
}

type SessionFormProps = { examType: ExamType; topic: ExamTopic; onSaved: (message: string) => void };

function SessionForm({ examType, topic, onSaved }: SessionFormProps) {
  const create = useCreateExamSession();
  const [minutes, setMinutes] = useState(30);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [empty, setEmpty] = useState(0);
  const [status, setStatus] = useState<Status>(null);
  const total = correct + incorrect + empty;

  const save = () => {
    setStatus(null);
    if (minutes === 0 && total === 0) {
      setStatus({ tone: "error", text: "Süre veya soru sayısı gir." });
      return;
    }
    create.mutate(
      { topicId: topic.id, topicName: topic.name, durationMinutes: minutes, correctCount: correct, incorrectCount: incorrect, emptyCount: empty },
      {
        onSuccess: () => onSaved(`“${topic.name}” kaydedildi${total ? ` · ${total} soru` : ""} · ${formatDuration(minutes)}.`),
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Çalışma kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <NumberStepper label="Süre" unit="dk" value={minutes} onChange={setMinutes} step={5} max={600} presets={[20, 40, 60, 90]} />
      <Text style={styles.muted}>Soru çözmediysen sayıları 0 bırak.</Text>
      <View style={styles.counters}>
        <CompactCounter label="Doğru" value={correct} onChange={setCorrect} accent={mobileTheme.colors.success} />
        <CompactCounter label="Yanlış" value={incorrect} onChange={setIncorrect} accent={mobileTheme.colors.danger} />
        <CompactCounter label="Boş" value={empty} onChange={setEmpty} />
      </View>
      {total > 0 ? (
        <Text style={styles.net} accessibilityLiveRegion="polite">
          {total} soru · tahmini net {calculateNet(examType, correct, incorrect).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}
        </Text>
      ) : null}
      <StatusMessage status={status} />
      <Button label="Çalışmayı kaydet" loading={create.isPending} onPress={save} />
    </View>
  );
}

function HistorySection() {
  const sessions = useExamSessions();
  const { month, setMonth, selectedDate, setSelectedDate } = useMonthSelection();
  return (
    <QueryState query={sessions} loadingText="Geçmiş yükleniyor…">
      {data => {
        const values = data.reduce<Record<string, number>>((map, session) => {
          const key = dayKeyOf(session.createdAt);
          map[key] = (map[key] ?? 0) + Math.max(session.totalCount ?? 0, 1);
          return map;
        }, {});
        const daySessions = data.filter(session => dayKeyOf(session.createdAt) === selectedDate);
        return (
          <>
            <MonthlyCalendar month={month} values={values} selectedDate={selectedDate} onSelect={setSelectedDate} onMonthChange={setMonth} valueLabel="soru" />
            <Card>
              <SectionHeader title={formatDayTitle(selectedDate)} />
              {daySessions.length ? (
                daySessions.map(session => (
                  <ListRow
                    key={session.id}
                    icon="school-outline"
                    title={session.subjectName}
                    subtitle={`${session.totalCount ?? 0} soru · ${formatDuration(session.durationMinutes)}`}
                  />
                ))
              ) : (
                <Text style={styles.muted}>Bu gün sınav çalışması yok.</Text>
              )}
            </Card>
          </>
        );
      }}
    </QueryState>
  );
}

function StatsSection({ examType }: { examType: ExamType }) {
  const [period, setPeriod] = useState<StatsPeriod>("weekly");
  const analytics = useExamAnalytics(examType, period);
  return (
    <>
      <SegmentedControl options={statsPeriods} value={period} onChange={setPeriod} />
      <QueryState query={analytics} loadingText="İstatistikler hesaplanıyor…">
        {data => (
          <>
            <StatRow>
              <StatTile label={`${periodTitle(period)} net`} value={data.totalNet.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} />
              <StatTile label="Soru" value={String(data.totalQuestions)} />
              <StatTile label="Başarı" value={`%${Math.round(data.overallAccuracy)}`} />
            </StatRow>
            <Card>
              <SectionHeader title="Net gelişimi" />
              <MiniBarChart
                items={data.timeline.map(item => ({ label: item.label, value: item.netScore }))}
                formatValue={value => value.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}
              />
            </Card>
            <Card>
              <SectionHeader title="Derslere göre" />
              {data.subjectBreakdown.length ? (
                data.subjectBreakdown.slice(0, 10).map(item => (
                  <ListRow
                    key={item.subjectId}
                    title={item.subjectName}
                    subtitle={`${item.totalCount} soru`}
                    trailing={<Text style={styles.value}>{item.netScore.toFixed(1)} net</Text>}
                  />
                ))
              ) : (
                <Text style={styles.muted}>Bu dönem için henüz kayıt yok.</Text>
              )}
            </Card>
          </>
        )}
      </QueryState>
    </>
  );
}

const styles = StyleSheet.create({
  chipRow: { gap: 8, paddingRight: 4 },
  counters: { flexDirection: "row", gap: 8 },
  form: { gap: 14 },
  net: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textAlign: "center" },
  value: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
});
