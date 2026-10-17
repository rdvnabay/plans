import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { EXAM_DEFINITIONS, type ExamKind } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { QueryState } from "@/components/ui/QueryState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { AnalysisTab } from "@/features/exams/AnalysisTab";
import { useExamCurriculum, useExamSessions, useExamSummary, useMockExams } from "@/features/exams/api";
import { ExamPicker } from "@/features/exams/ExamPicker";
import { useExamPreferences, useUpdateExamPreferences, withExams, type ExamPreferences } from "@/features/exams/examPreferences";
import { GoalForm } from "@/features/exams/GoalForm";
import { MockExamForm } from "@/features/exams/MockExamForm";
import { MockExamsTab } from "@/features/exams/MockExamsTab";
import { OverviewTab } from "@/features/exams/OverviewTab";
import { TopicLogForm, type TopicTarget } from "@/features/exams/TopicLogForm";
import { TopicsTab } from "@/features/exams/TopicsTab";
import { mobileTheme } from "@/theme";

const tabs = [
  { value: "overview", label: "Özet" },
  { value: "topics", label: "Konular" },
  { value: "mocks", label: "Deneme" },
  { value: "analysis", label: "Analiz" },
] as const;

type Tab = (typeof tabs)[number]["value"];

export function ExamsScreen() {
  const preferences = useExamPreferences();
  return (
    <Screen>
      <QueryState query={preferences} loadingText="Sınavların yükleniyor…">
        {data => (data.exams.length === 0 || !data.active ? <ExamOnboarding preferences={data} /> : <ExamWorkspace preferences={data} examType={data.active} />)}
      </QueryState>
    </Screen>
  );
}

/** İlk açılış: yalnız hazırlanılan sınavlar seçilir; diğerleri sonradan eklenebilir. */
function ExamOnboarding({ preferences }: { preferences: ExamPreferences }) {
  const update = useUpdateExamPreferences();
  const [selected, setSelected] = useState<ExamKind[]>([]);
  return (
    <>
      <ScreenHeader showBack title="Hangi sınava hazırlanıyorsun?" subtitle="Yalnız seçtiğin sınavların dersleri, denemeleri ve istatistikleri görünür. Diğerlerini istediğin zaman ekleyebilirsin." />
      <ExamPicker
        selected={selected}
        onToggle={kind => setSelected(current => (current.includes(kind) ? current.filter(item => item !== kind) : [...current, kind]))}
      />
      <Button
        label={selected.length ? `Başla (${selected.map(kind => EXAM_DEFINITIONS[kind].label).join(", ")})` : "Sınav seç"}
        disabled={selected.length === 0}
        loading={update.isPending}
        onPress={() => update.mutate(withExams(preferences, selected))}
      />
    </>
  );
}

function ExamWorkspace({ preferences, examType }: { preferences: ExamPreferences; examType: ExamKind }) {
  const update = useUpdateExamPreferences();
  const [tab, setTab] = useState<Tab>("overview");
  const [logTopic, setLogTopic] = useState<TopicTarget | null>(null);
  const [mockFormOpen, setMockFormOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [saved, setSaved] = useState<Status>(null);
  const curriculum = useExamCurriculum(examType);
  const summary = useExamSummary(examType);
  const mocks = useMockExams(examType);
  const sessions = useExamSessions();

  const topicIds = new Set(curriculum.data?.flatMap(subject => subject.topics.map(topic => topic.id)) ?? []);
  const examSessions = (sessions.data ?? []).filter(session => topicIds.has(session.subjectId));
  const goal = preferences.goals[examType];
  const definition = EXAM_DEFINITIONS[examType];

  const openLog = (topic: TopicTarget) => {
    setSaved(null);
    setLogTopic(topic);
  };
  const openMockForm = () => {
    setSaved(null);
    setMockFormOpen(true);
  };

  return (
    <>
      <ScreenHeader
        showBack
        eyebrow="Sınav hazırlığı"
        title={definition.label}
        subtitle={definition.title}
        trailing={<IconButton icon="options-outline" label="Sınavlarımı düzenle" onPress={() => setManageOpen(true)} />}
      />
      {preferences.exams.length > 1 ? (
        // ScrollView varsayılan olarak flexGrow: 1 alır; içerik kısa kalınca (ör. boş Deneme sekmesi) ekranın
        // boş yüksekliğini doldurup çipleri dikey uzatıyordu. Yükseklik içeriğe sabitlenir.
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.examScroll} contentContainerStyle={styles.examRow}>
          {preferences.exams.map(kind => (
            <Chip
              key={kind}
              label={EXAM_DEFINITIONS[kind].label}
              selected={kind === examType}
              onPress={() => {
                if (kind === examType) return;
                setSaved(null);
                update.mutate({ ...preferences, active: kind });
              }}
            />
          ))}
        </ScrollView>
      ) : null}
      <SegmentedControl options={tabs} value={tab} onChange={setTab} />
      <StatusMessage status={saved} />

      {tab === "overview" ? (
        <QueryState query={curriculum} loadingText="Özet hazırlanıyor…">
          {subjects => (
            <OverviewTab
              examType={examType}
              goal={goal}
              subjects={subjects}
              topicProgress={summary.data?.topicProgresses ?? []}
              sessions={examSessions}
              mocks={mocks.data ?? []}
              onEditGoal={() => setGoalOpen(true)}
              onStudy={openLog}
              onAddMock={openMockForm}
              onOpenTopics={() => setTab("topics")}
            />
          )}
        </QueryState>
      ) : tab === "topics" ? (
        <TopicsTab examType={examType} onStudy={openLog} />
      ) : tab === "mocks" ? (
        <MockExamsTab examType={examType} targetNet={goal?.targetNet ?? null} onAddMock={openMockForm} />
      ) : (
        <AnalysisTab examType={examType} sessions={examSessions} mocks={mocks.data ?? []} />
      )}

      <Sheet visible={logTopic !== null} title={logTopic?.name ?? ""} onClose={() => setLogTopic(null)}>
        {logTopic ? (
          <TopicLogForm
            key={logTopic.id}
            examType={examType}
            topic={logTopic}
            onSaved={message => {
              setSaved({ tone: "success", text: message });
              setLogTopic(null);
            }}
          />
        ) : null}
      </Sheet>

      <Sheet visible={mockFormOpen} title={`${definition.label} deneme sonucu`} onClose={() => setMockFormOpen(false)}>
        {mockFormOpen && curriculum.data ? (
          <MockExamForm
            examType={examType}
            subjects={curriculum.data}
            onSaved={message => {
              setSaved({ tone: "success", text: message });
              setMockFormOpen(false);
              setTab("mocks");
            }}
          />
        ) : (
          <Text style={styles.muted}>Dersler yükleniyor…</Text>
        )}
      </Sheet>

      <Sheet visible={goalOpen} title={`${definition.label} hedefi`} onClose={() => setGoalOpen(false)}>
        {goalOpen ? (
          <GoalForm
            examType={examType}
            goal={goal}
            saving={update.isPending}
            onSave={next =>
              update.mutate(
                { ...preferences, goals: { ...preferences.goals, [examType]: next } },
                {
                  onSuccess: () => {
                    setGoalOpen(false);
                    setSaved({ tone: "success", text: "Hedefin kaydedildi." });
                  },
                }
              )
            }
          />
        ) : null}
      </Sheet>

      <Sheet visible={manageOpen} title="Sınavlarım" onClose={() => setManageOpen(false)}>
        <ManageExams preferences={preferences} onDone={() => setManageOpen(false)} />
      </Sheet>
    </>
  );
}

function ManageExams({ preferences, onDone }: { preferences: ExamPreferences; onDone: () => void }) {
  const update = useUpdateExamPreferences();
  const [selected, setSelected] = useState<ExamKind[]>(preferences.exams);
  return (
    <View style={styles.manage}>
      <Text style={styles.muted}>Çıkardığın sınavın kayıtları silinmez; yeniden eklediğinde geri gelir.</Text>
      <ExamPicker
        selected={selected}
        onToggle={kind => setSelected(current => (current.includes(kind) ? current.filter(item => item !== kind) : [...current, kind]))}
      />
      <Button
        label="Kaydet"
        disabled={selected.length === 0}
        loading={update.isPending}
        onPress={() => update.mutate(withExams(preferences, selected), { onSuccess: onDone })}
      />
      {selected.length === 0 ? <Text style={styles.muted}>En az bir sınav seçili olmalı.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  examScroll: { flexGrow: 0 },
  examRow: { alignItems: "center", gap: 8, paddingRight: 4 },
  manage: { gap: 14 },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
});
