import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import type { ExamSubject, ExamSummaryResponse } from "@personalhub/api-client";
import type { ExamAnalyticsResponse } from "@personalhub/api-client";
import type { StudySession } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Choice, Metric, Panel, Row, SectionTitle, BodyText, Loading, InlineError } from "@/components/ModulePrimitives";
import { MonthlyCalendar, monthDateKey } from "@/components/MonthlyCalendar";
import { MiniBarChart } from "@/components/MiniBarChart";
import { MobileApiError, mobileApi } from "@/api/client";
import { mobileTheme } from "@/theme";

const examTypes = [
  { id: "tyt", label: "TYT" },
  { id: "ayt", label: "AYT" },
  { id: "lgs", label: "LGS" },
  { id: "kpss", label: "KPSS" },
] as const;

type ExamType = typeof examTypes[number]["id"];
type ExamView = "study" | "calendar" | "analytics";
const timeframes = [{ id: "weekly", label: "Hafta" }, { id: "monthly", label: "Ay" }, { id: "yearly", label: "Yıl" }] as const;
type Timeframe = typeof timeframes[number]["id"];

export default function ExamsScreen() {
  const [examType, setExamType] = useState<ExamType>("tyt");
  const [subjects, setSubjects] = useState<ExamSubject[]>([]);
  const [summary, setSummary] = useState<ExamSummaryResponse | null>(null);
  const [analytics, setAnalytics] = useState<ExamAnalyticsResponse | null>(null);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [view, setView] = useState<ExamView>("study");
  const [timeframe, setTimeframe] = useState<Timeframe>("weekly");
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1, 12); });
  const [selectedDate, setSelectedDate] = useState(monthDateKey(new Date()));
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [minutes, setMinutes] = useState("");
  const [correct, setCorrect] = useState("");
  const [incorrect, setIncorrect] = useState("");
  const [empty, setEmpty] = useState("");

  const selectedSubject = subjects.find(subject => subject.id === selectedSubjectId) ?? subjects[0] ?? null;
  const selectedTopic = selectedSubject?.topics.find(topic => topic.id === selectedTopicId) ?? null;
  const progressByTopic = useMemo(() => new Map(summary?.topicProgresses.map(progress => [progress.topicId, progress]) ?? []), [summary]);
  const examCalendarValues = useMemo(() => sessions.filter(session => (session.totalCount ?? 0) > 0).reduce<Record<string, number>>((map, session) => { const key = monthDateKey(new Date(session.createdAt)); map[key] = (map[key] ?? 0) + (session.totalCount ?? 0); return map; }, {}), [sessions]);

  const loadData = useCallback(async (type: ExamType, period: Timeframe = timeframe) => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const [curriculumResponse, summaryResponse, analyticsResponse, sessionResponse] = await Promise.all([
        mobileApi.getExamCurriculum(type),
        mobileApi.getExamSummary(type),
        mobileApi.getExamAnalytics(type, period),
        mobileApi.getStudySessions(),
      ]);
      setSubjects(curriculumResponse.data);
      setSelectedSubjectId(current => curriculumResponse.data.some(subject => subject.id === current) ? current : curriculumResponse.data[0]?.id ?? null);
      setSelectedTopicId(current => curriculumResponse.data.some(subject => subject.topics.some(topic => topic.id === current)) ? current : curriculumResponse.data[0]?.topics[0]?.id ?? null);
      setSummary(summaryResponse.data);
      setAnalytics(analyticsResponse.data);
      setSessions(sessionResponse.data.filter(session => session.moduleType === "exam"));
    } catch (error) {
      setErrorMessage(error instanceof MobileApiError ? error.message : "Sınav bilgileri yüklenemedi.");
    } finally {
      setIsLoading(false);
    }
  }, [timeframe]);

  useEffect(() => { void loadData(examType, timeframe); }, [examType, timeframe, loadData]);

  const saveSession = async () => {
    if (!selectedTopic) return;
    const values = [minutes, correct, incorrect, empty].map(value => value.trim() === "" ? 0 : Number(value));
    if (values.some(value => !Number.isInteger(value) || value < 0)) {
      setFormMessage("Süre ve soru sayıları sıfır veya pozitif tam sayı olmalı.");
      return;
    }
    const [durationMinutes, correctCount, incorrectCount, emptyCount] = values;
    const totalCount = correctCount + incorrectCount + emptyCount;
    if (durationMinutes === 0 && totalCount === 0) {
      setFormMessage("Kayıt için süre veya soru sayısı gir.");
      return;
    }

    setIsSaving(true);
    setFormMessage("");
    try {
      await mobileApi.createExamSession({
        moduleType: "exam",
        subjectId: selectedTopic.id,
        subjectName: selectedTopic.name,
        durationMinutes,
        correctCount,
        incorrectCount,
        emptyCount,
        totalCount,
      });
      setMinutes("");
      setCorrect("");
      setIncorrect("");
      setEmpty("");
      setSelectedTopicId(null);
      setFormMessage("Çalışma kaydedildi.");
      await loadData(examType, timeframe);
    } catch (error) {
      setFormMessage(error instanceof MobileApiError ? error.message : "Çalışma kaydedilemedi.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={isLoading && subjects.length > 0} onRefresh={() => void loadData(examType)} tintColor={mobileTheme.colors.primary} />}>
      <View style={styles.header}>
        <Text style={styles.kicker}>ÇALIŞMA ALANI</Text>
        <Text style={styles.title}>Sınav hazırlık</Text>
        <Text style={styles.subtitle}>Dersini ve konunu seç, çalışmanı kısa yoldan kaydet.</Text>
      </View>

      <View style={styles.examPicker}>
        {examTypes.map(type => (
          <Pressable key={type.id} accessibilityRole="button" accessibilityState={{ selected: examType === type.id }} onPress={() => { setExamType(type.id); setSelectedTopicId(null); setFormMessage(""); }} style={[styles.examButton, examType === type.id && styles.examButtonSelected]}>
            <Text style={[styles.examButtonText, examType === type.id && styles.examButtonTextSelected]}>{type.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.viewPicker}>{([["study", "Çalışma"], ["calendar", "Takvim"], ["analytics", "İstatistik"]] as [ExamView, string][]).map(([id, label]) => <Choice key={id} label={label} selected={view === id} onPress={() => setView(id)} />)}</View>

      {isLoading && subjects.length === 0 && <View style={styles.stateCard}><ActivityIndicator color={mobileTheme.colors.primary} /><Text style={styles.muted}>Dersler yükleniyor…</Text></View>}
      {!!errorMessage && <View style={styles.stateCard}><Text style={styles.errorText}>{errorMessage}</Text><ActionButton label="Yeniden yükle" onPress={() => void loadData(examType)} /></View>}

      {!isLoading && !errorMessage && view === "study" && (
        <>
          {summary && (
            <View style={styles.summaryCard}>
              <Text style={styles.sectionTitle}>Bu sınav türündeki ilerlemen</Text>
              <View style={styles.summaryMetrics}>
                <SummaryMetric label="Net" value={summary.totalNet.toFixed(1)} />
                <SummaryMetric label="Soru" value={`${summary.totalQuestions}`} />
                <SummaryMetric label="Çalışma" value={`${summary.totalMinutes} dk`} />
              </View>
            </View>
          )}

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Ders seç</Text>
            <Text style={styles.muted}>{subjects.length} ders</Text>
          </View>
          {subjects.length === 0 ? <View style={styles.stateCard}><Text style={styles.muted}>Bu sınav türü için ders bulunamadı.</Text></View> : (
            <View style={styles.subjectList}>
              {subjects.map(subject => (
                <Pressable key={subject.id} accessibilityRole="button" accessibilityState={{ selected: selectedSubject?.id === subject.id }} onPress={() => { setSelectedSubjectId(subject.id); setSelectedTopicId(null); setFormMessage(""); }} style={[styles.subjectButton, selectedSubject?.id === subject.id && styles.subjectButtonSelected]}>
                  <Text numberOfLines={1} style={[styles.subjectText, selectedSubject?.id === subject.id && styles.subjectTextSelected]}>{subject.name}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {!!selectedSubject && (
            <View style={styles.topicsCard}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>{selectedSubject.name} konuları</Text>
                <Text style={styles.muted}>{selectedSubject.topics.length} konu</Text>
              </View>
              {selectedSubject.topics.map(topic => {
                const progress = progressByTopic.get(topic.id);
                const isSelected = selectedTopicId === topic.id;
                return (
                  <Pressable key={topic.id} accessibilityRole="button" accessibilityState={{ selected: isSelected }} onPress={() => { setSelectedTopicId(isSelected ? null : topic.id); setFormMessage(""); }} style={[styles.topicRow, isSelected && styles.topicRowSelected]}>
                    <View style={styles.topicCopy}>
                      <Text numberOfLines={1} style={styles.topicName}>{topic.name}</Text>
                      <Text style={styles.topicProgress}>{progress ? `${progress.totalCount} soru · ${progress.netScore.toFixed(1)} net` : "Henüz kayıt yok"}</Text>
                    </View>
                    <Text style={[styles.topicAction, isSelected && styles.topicActionSelected]}>{isSelected ? "Seçildi" : "Seç"}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {!!selectedTopic && (
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>“{selectedTopic.name}” çalışması</Text>
              <Text style={styles.formHint}>Soru çözmediysen doğru/yanlış/boş alanlarını boş bırak. Süre isteğe bağlıdır.</Text>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Süre (dakika)</Text>
                <NumberField value={minutes} onChangeText={setMinutes} placeholder="İsteğe bağlı" />
              </View>
              <View style={styles.answersRow}>
                <NumberField label="Doğru" value={correct} onChangeText={setCorrect} color={mobileTheme.colors.primary} />
                <NumberField label="Yanlış" value={incorrect} onChangeText={setIncorrect} color={mobileTheme.colors.danger} />
                <NumberField label="Boş" value={empty} onChangeText={setEmpty} />
              </View>
              {!!formMessage && <Text style={formMessage === "Çalışma kaydedildi." ? styles.successText : styles.errorText}>{formMessage}</Text>}
              <ActionButton label={isSaving ? "Kaydediliyor…" : "Çalışmayı kaydet"} disabled={isSaving} onPress={() => void saveSession()} />
            </View>
          )}
        </>
      )}
      {!isLoading && !errorMessage && view === "calendar" && <>
        <MonthlyCalendar month={month} values={examCalendarValues} selectedDate={selectedDate} onSelect={setSelectedDate} onMonthChange={setMonth} valueLabel="soru" />
        <Panel><SectionTitle>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</SectionTitle>{sessions.filter(session => session.moduleType === "exam" && monthDateKey(new Date(session.createdAt)) === selectedDate).length ? sessions.filter(session => session.moduleType === "exam" && monthDateKey(new Date(session.createdAt)) === selectedDate).map(session => <View key={session.id} style={styles.calendarRow}><Text style={styles.calendarSubject}>{session.subjectName}</Text><Text style={styles.calendarMeta}>{session.totalCount ?? 0} soru · {session.durationMinutes} dk</Text></View>) : <BodyText muted>Bu tarihte sınav çalışması kaydı yok.</BodyText>}</Panel>
      </>}
      {!isLoading && !errorMessage && view === "analytics" && <>
        <View style={styles.viewPicker}>{timeframes.map(item => <Choice key={item.id} label={item.label} selected={timeframe === item.id} onPress={() => setTimeframe(item.id)} />)}</View>
        {analytics ? <><Row><Metric label="Toplam net" value={analytics.totalNet.toFixed(1)} /><Metric label="Soru" value={String(analytics.totalQuestions)} /><Metric label="Başarı" value={`${Math.round(analytics.overallAccuracy)}%`} /></Row><Panel><SectionTitle>Net gelişimi</SectionTitle><MiniBarChart items={analytics.timeline.map(item => ({ label: item.label, value: item.netScore }))} formatValue={value => `${value.toFixed(1)}`} /></Panel><Panel><SectionTitle>Derslere göre net</SectionTitle>{analytics.subjectBreakdown.length ? analytics.subjectBreakdown.slice(0, 10).map(item => <View key={item.subjectId} style={styles.calendarRow}><Text style={styles.calendarSubject}>{item.subjectName}</Text><Text style={styles.calendarMeta}>{item.netScore.toFixed(1)} net · {item.totalCount} soru</Text></View>) : <BodyText muted>Bu sınav türü için henüz istatistik yok.</BodyText>}</Panel></> : <Loading />}
      </>}
    </Screen>
  );
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return <View style={styles.summaryMetric}><Text style={styles.summaryValue}>{value}</Text><Text style={styles.summaryLabel}>{label}</Text></View>;
}

function NumberField({ label, value, onChangeText, placeholder, color }: { label?: string; value: string; onChangeText: (value: string) => void; placeholder?: string; color?: string }) {
  return (
    <View style={styles.fieldGroup}>
      {!!label && <Text style={[styles.fieldLabel, color ? { color } : null]}>{label}</Text>}
      <TextInput value={value} onChangeText={value => onChangeText(value.replace(/[^0-9]/g, ""))} placeholder={placeholder ?? "0"} placeholderTextColor={mobileTheme.colors.textMuted} keyboardType="number-pad" style={styles.input} accessibilityLabel={label ?? "Süre dakika"} />
    </View>
  );
}

function ActionButton({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[styles.actionButton, disabled && styles.actionButtonDisabled]}><Text style={styles.actionButtonText}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  header: { paddingTop: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.sm },
  kicker: { color: mobileTheme.colors.primary, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  title: { marginTop: 7, color: mobileTheme.colors.text, fontSize: 28, fontWeight: "700" },
  subtitle: { marginTop: 6, color: mobileTheme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  examPicker: { flexDirection: "row", gap: 8 },
  viewPicker: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  examButton: { flex: 1, alignItems: "center", paddingVertical: 11, borderRadius: mobileTheme.radius.sm, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  examButtonSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  examButtonText: { color: mobileTheme.colors.textSecondary, fontSize: 13, fontWeight: "700" },
  examButtonTextSelected: { color: mobileTheme.colors.primary },
  summaryCard: { gap: 13, padding: 15, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 3 },
  sectionTitle: { color: mobileTheme.colors.text, fontSize: 15, fontWeight: "700" },
  summaryMetrics: { flexDirection: "row", gap: 8 },
  summaryMetric: { flex: 1, gap: 4, padding: 10, borderRadius: mobileTheme.radius.sm, backgroundColor: mobileTheme.colors.surfaceRaised },
  summaryValue: { color: mobileTheme.colors.text, fontSize: 17, fontWeight: "700" },
  summaryLabel: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  muted: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  subjectList: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  subjectButton: { maxWidth: "100%", paddingHorizontal: 11, paddingVertical: 8, borderRadius: mobileTheme.radius.full, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  subjectButtonSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  subjectText: { color: mobileTheme.colors.textSecondary, fontSize: 12, fontWeight: "600" },
  subjectTextSelected: { color: mobileTheme.colors.primary },
  topicsCard: { gap: 10, padding: 14, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  topicRow: { minHeight: 53, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 10, paddingVertical: 8, borderRadius: mobileTheme.radius.sm, borderWidth: 1, borderColor: "transparent" },
  topicRowSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  topicCopy: { flex: 1, gap: 4 },
  topicName: { color: mobileTheme.colors.text, fontSize: 12, fontWeight: "600" },
  topicProgress: { color: mobileTheme.colors.textMuted, fontSize: 10 },
  topicAction: { color: mobileTheme.colors.textMuted, fontSize: 11, fontWeight: "600" },
  topicActionSelected: { color: mobileTheme.colors.primary },
  formCard: { gap: 12, padding: 15, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.surface },
  formHint: { color: mobileTheme.colors.textMuted, fontSize: 11, lineHeight: 16 },
  fieldGroup: { flex: 1, gap: 6 },
  fieldLabel: { color: mobileTheme.colors.textSecondary, fontSize: 11, fontWeight: "600" },
  input: { minHeight: 43, paddingHorizontal: 11, paddingVertical: 9, borderRadius: mobileTheme.radius.sm, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.background, color: mobileTheme.colors.text, fontSize: 14 },
  answersRow: { flexDirection: "row", gap: 8 },
  actionButton: { alignItems: "center", paddingVertical: 12, borderRadius: mobileTheme.radius.sm, backgroundColor: mobileTheme.colors.primary },
  actionButtonDisabled: { opacity: 0.6 },
  actionButtonText: { color: mobileTheme.colors.onPrimary, fontSize: 13, fontWeight: "700" },
  stateCard: { alignItems: "center", gap: 10, padding: 18, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  errorText: { color: mobileTheme.colors.danger, fontSize: 12, lineHeight: 17 },
  successText: { color: mobileTheme.colors.primary, fontSize: 12, fontWeight: "600" },
  calendarRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: mobileTheme.colors.border },
  calendarSubject: { flex: 1, color: mobileTheme.colors.text, fontSize: 12, fontWeight: "600" },
  calendarMeta: { color: mobileTheme.colors.textMuted, fontSize: 10 },
});
