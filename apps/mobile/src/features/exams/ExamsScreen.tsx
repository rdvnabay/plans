import { useCallback, useMemo, useState } from "react";
import { router, type Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { ExamGoalDto, ExamGoalPeriod } from "@personalhub/api-client";
import { EXAM_DEFINITIONS, type ExamKind } from "@personalhub/shared";
import { MobileApiError } from "@/api/client";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { TabPager } from "@/components/TabPager";
import { Button } from "@/components/ui/Button";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { QueryState } from "@/components/ui/QueryState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { AnalysisTab } from "@/features/exams/AnalysisTab";
import {
  useCreateExamGoal,
  useDeleteExamGoal,
  useDeleteExamSession,
  useExamCurriculum,
  useExamGoals,
  useExamSessions,
  useExamSummary,
  useMockExams,
  useUpdateExamGoal,
} from "@/features/exams/api";
import { ExamBottomNav, type ExamTab } from "@/features/exams/ExamBottomNav";
import { ExamPicker } from "@/features/exams/ExamPicker";
import {
  useExamPreferences,
  useUpdateExamPreferences,
  withExams,
  type ExamPreferences,
} from "@/features/exams/examPreferences";
import { GoalForm, type GoalFormSubmit, type GoalPreset } from "@/features/exams/GoalForm";
import { GoalsTab } from "@/features/exams/GoalsTab";
import { MockExamsTab } from "@/features/exams/MockExamsTab";
import { OverviewTab } from "@/features/exams/OverviewTab";
import { TopicLogForm, type LogCarryOver, type TopicTarget } from "@/features/exams/TopicLogForm";
import { ExamRecordHub } from "@/features/exams/ExamRecordHub";
import { TopicsTab } from "@/features/exams/TopicsTab";
import { mobileTheme, themedStyles } from "@/theme";

type Tab = ExamTab;
const EXAM_TABS: readonly ExamTab[] = ["overview", "topics", "goals", "mocks", "analysis"];

/** Kayıt paneli: konu seçimi ya da seçili konunun formu. */
type LogPanel =
  | {
      mode: "pick";
      initialMode?: "study" | "mock";
      hideModeTabs?: boolean;
      initialSubjectId?: string;
      carryOver?: LogCarryOver;
    }
  | { mode: "form"; topic: TopicTarget; carryOver?: LogCarryOver }
  | null;

type ShowToast = (toast: NonNullable<UndoToastState>) => void;

export function ExamsScreen() {
  const preferences = useExamPreferences();
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  if (preferences.data === undefined) {
    return (
      <View style={styles.root}>
        <Screen>
          <QueryState query={preferences} loadingText="Sınavların yükleniyor…">
            {() => null}
          </QueryState>
        </Screen>
        <UndoToast toast={toast} onDismiss={dismissToast} />
      </View>
    );
  }

  if (preferences.data.exams.length === 0 || !preferences.data.active) {
    return (
      <View style={styles.root}>
        <Screen>
          <ExamOnboarding preferences={preferences.data} />
        </Screen>
        <UndoToast toast={toast} onDismiss={dismissToast} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ExamWorkspace preferences={preferences.data} examType={preferences.data.active} showToast={setToast} />
      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
  );
}

/** İlk açılış: yalnız hazırlanılan sınavlar seçilir; diğerleri sonradan eklenebilir. */
function ExamOnboarding({ preferences }: { preferences: ExamPreferences }) {
  const update = useUpdateExamPreferences();
  const [selected, setSelected] = useState<ExamKind[]>([]);
  return (
    <>
      <ScreenHeader
        showBack
        title="Hangi sınava hazırlanıyorsun?"
        subtitle="Yalnız seçtiğin sınavların dersleri, denemeleri ve istatistikleri görünür. Diğerlerini istediğin zaman ekleyebilirsin."
      />
      <ExamPicker
        selected={selected}
        onToggle={kind =>
          setSelected(current => (current.includes(kind) ? current.filter(item => item !== kind) : [...current, kind]))
        }
      />
      <Button
        label={
          selected.length ? `Başla (${selected.map(kind => EXAM_DEFINITIONS[kind].label).join(", ")})` : "Sınav seç"
        }
        disabled={selected.length === 0}
        loading={update.isPending}
        onPress={() => update.mutate(withExams(preferences, selected))}
      />
    </>
  );
}

type WorkspaceProps = { preferences: ExamPreferences; examType: ExamKind; showToast: ShowToast };

const NET_PERIOD_PRIORITY: ExamGoalPeriod[] = ["overall", "monthly", "weekly", "daily"];

function findExamNetGoal(goals: ExamGoalDto[]): ExamGoalDto | null {
  const candidates = goals.filter(item => item.scope === "exam" && item.metric === "net");
  for (const period of NET_PERIOD_PRIORITY) {
    const match = candidates.find(item => item.period === period);
    if (match) return match;
  }
  return null;
}

function ExamWorkspace({ preferences, examType, showToast }: WorkspaceProps) {
  const insets = useSafeAreaInsets();
  const update = useUpdateExamPreferences();
  const removeSession = useDeleteExamSession();
  const createGoal = useCreateExamGoal();
  const updateGoal = useUpdateExamGoal();
  const deleteGoal = useDeleteExamGoal();
  const [tab, setTab] = useState<Tab>("overview");
  const [logPanel, setLogPanel] = useState<LogPanel>(null);
  const [topicsSubjectId, setTopicsSubjectId] = useState<string | null>(null);
  const [goalModal, setGoalModal] = useState<{ goal?: ExamGoalDto | null; preset?: GoalPreset | null } | null>(null);
  const [goalError, setGoalError] = useState<string | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const curriculum = useExamCurriculum(examType);
  const summary = useExamSummary(examType);
  const mocks = useMockExams(examType);
  const sessions = useExamSessions();
  const goalsQuery = useExamGoals(examType);

  const topicIds = new Set(curriculum.data?.flatMap(subject => subject.topics.map(topic => topic.id)) ?? []);
  const examSessions = (sessions.data ?? []).filter(session => topicIds.has(session.subjectId));
  const examNetGoal = useMemo(() => findExamNetGoal(goalsQuery.data ?? []), [goalsQuery.data]);
  const definition = EXAM_DEFINITIONS[examType];

  const openLog = (topic: TopicTarget) => setLogPanel({ mode: "form", topic });
  const openPicker = (initialMode: "study" | "mock" = "study", hideModeTabs = false, initialSubjectId?: string) =>
    setLogPanel({ mode: "pick", initialMode, hideModeTabs, initialSubjectId });

  const openGoalModal = (goal?: ExamGoalDto | null, preset?: GoalPreset | null) => {
    setGoalError(null);
    setGoalModal({ goal: goal ?? null, preset: preset ?? null });
  };

  const handleSaveGoal = (payload: GoalFormSubmit) => {
    setGoalError(null);
    const targetId = goalModal?.goal?.id ?? payload.existingGoalId;
    if (targetId) {
      updateGoal.mutate(
        {
          goalId: targetId,
          input: {
            period: payload.period,
            metric: payload.metric,
            scope: payload.scope,
            subjectId: payload.subjectId,
            topicId: payload.topicId,
            targetValue: payload.targetValue,
          },
        },
        {
          onSuccess: () => {
            setGoalModal(null);
            showToast({ id: `goal-${Date.now()}`, message: "Hedefin güncellendi." });
          },
          onError: error => {
            setGoalError(error instanceof MobileApiError ? error.message : "Hedef güncellenemedi.");
          },
        }
      );
      return;
    }

    createGoal.mutate(
      {
        examType,
        period: payload.period,
        metric: payload.metric,
        scope: payload.scope,
        subjectId: payload.subjectId,
        topicId: payload.topicId,
        targetValue: payload.targetValue,
      },
      {
        onSuccess: () => {
          setGoalModal(null);
          showToast({ id: `goal-${Date.now()}`, message: "Hedefin kaydedildi." });
        },
        onError: error => {
          setGoalError(error instanceof MobileApiError ? error.message : "Hedef kaydedilemedi.");
        },
      }
    );
  };

  const handleDeleteGoal = (goal: ExamGoalDto) => {
    deleteGoal.mutate(goal.id, {
      onSuccess: () => {
        showToast({
          id: `del-goal-${goal.id}`,
          message: "Hedef silindi.",
          onUndo: () => {
            createGoal.mutate(
              {
                examType: goal.examType,
                period: goal.period,
                metric: goal.metric,
                scope: goal.scope,
                subjectId: goal.subjectId,
                topicId: goal.topicId,
                targetValue: goal.targetValue,
              },
              {
                onError: error => {
                  showToast({
                    id: `undo-goal-err-${Date.now()}`,
                    message: error instanceof MobileApiError ? error.message : "Hedef geri yüklenemedi.",
                  });
                },
              }
            );
          },
        });
      },
      onError: error => {
        showToast({
          id: `del-goal-err-${Date.now()}`,
          message: error instanceof MobileApiError ? error.message : "Hedef silinemedi.",
        });
      },
    });
  };

  const showFab = tab === "topics" || tab === "goals" || tab === "mocks";

  const handleFabPress = () => {
    if (tab === "goals") {
      openGoalModal();
      return;
    }
    if (tab === "mocks") {
      router.push(`/exam-mock?type=${examType}` as Href);
      return;
    }
    if (tab === "topics") {
      openPicker("study", true, topicsSubjectId ?? undefined);
    }
  };

  const fabConfig =
    tab === "goals"
      ? { label: "Hedef Ekle", hint: "Yeni sınav hedefi oluşturur" }
      : tab === "mocks"
        ? { label: "Deneme Sınavı Ekle", hint: "Yeni deneme sınavı kaydı başlatır" }
        : { label: "Çalışma Kaydet", hint: "Konu çalışması ve soru çözümü kaydeder" };

  return (
    <TabBarScreenProvider value>
      <View style={styles.workspace}>
        <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
          <OfflineBanner />
          <View style={styles.headerWrapper}>
            <ScreenHeader
              showBack
              eyebrow="Sınav hazırlığı"
              title={definition.label}
              onTitlePress={() => setManageOpen(true)}
              titlePressHint="Sınav değiştir veya ekle"
            />
          </View>

          <TabPager tabs={EXAM_TABS} activeTab={tab} onSelectTab={setTab}>
            {currentTab => (
              <ScrollView
                contentContainerStyle={[styles.tabScrollContent, { paddingBottom: 88 }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {currentTab === "overview" && (
                  <QueryState query={curriculum} loadingText="Özet hazırlanıyor…">
                    {subjects => (
                      <OverviewTab
                        examType={examType}
                        targetNetGoal={examNetGoal}
                        subjects={subjects}
                        topicProgress={summary.data?.topicProgresses ?? []}
                        sessions={examSessions}
                        mocks={mocks.data ?? []}
                        onEditGoal={() =>
                          openGoalModal(
                            examNetGoal,
                            examNetGoal ? null : { metric: "net", period: "overall", scope: "exam" }
                          )
                        }
                        onStudy={openLog}
                        onOpenTopics={() => setTab("topics")}
                      />
                    )}
                  </QueryState>
                )}
                {currentTab === "topics" && (
                  <TopicsTab examType={examType} onLogTopic={openLog} onSubjectChange={setTopicsSubjectId} />
                )}
                {currentTab === "goals" && (
                  <GoalsTab
                    goalsQuery={goalsQuery}
                    deletingGoalId={deleteGoal.isPending ? deleteGoal.variables : null}
                    onAddGoal={preset => openGoalModal(null, preset)}
                    onEditGoal={item => openGoalModal(item)}
                    onDeleteGoal={handleDeleteGoal}
                  />
                )}
                {currentTab === "mocks" && (
                  <MockExamsTab examType={examType} targetNet={examNetGoal?.targetValue ?? null} />
                )}
                {currentTab === "analysis" && (
                  <AnalysisTab
                    examType={examType}
                    subjects={curriculum.data ?? []}
                    sessions={examSessions}
                    mocks={mocks.data ?? []}
                  />
                )}
              </ScrollView>
            )}
          </TabPager>
        </SafeAreaView>

        {/* Sağ altta yüzen dairesel Hızlı Ekle (FAB) butonu */}
        {showFab ? (
          <FloatingActionButton
            label={fabConfig.label}
            hint={fabConfig.hint}
            onPress={handleFabPress}
            bottomOffset={68 + insets.bottom + 16}
          />
        ) : null}

        <ExamBottomNav activeTab={tab} onSelectTab={setTab} />

        <Sheet
          visible={logPanel !== null}
          showClose={false}
          title={
            logPanel?.mode === "form"
              ? logPanel.topic.name
              : logPanel?.hideModeTabs
                ? "Konu Çalışması Kaydet"
                : "Hızlı Kayıt"
          }
          onClose={() => setLogPanel(null)}
        >
          {logPanel?.mode === "pick" && curriculum.data ? (
            <ExamRecordHub
              examType={examType}
              subjects={curriculum.data}
              sessions={examSessions}
              initialMode={logPanel.initialMode ?? "study"}
              initialSubjectId={logPanel.initialSubjectId}
              hideModeTabs={logPanel.hideModeTabs}
              onPickTopic={topic => setLogPanel({ mode: "form", topic, carryOver: logPanel.carryOver })}
              onOpenMock={scope => {
                setLogPanel(null);
                router.push(`/exam-mock?type=${examType}&scope=${scope}` as Href);
              }}
            />
          ) : null}
          {logPanel?.mode === "form" ? (
            <TopicLogForm
              key={logPanel.topic.id}
              examType={examType}
              topic={logPanel.topic}
              carryOver={logPanel.carryOver}
              onSaved={(session, again, carryOver) => {
                showToast({
                  id: session.id,
                  message: `“${logPanel.topic.name}” kaydedildi.`,
                  onUndo: () => removeSession.mutate(session.id),
                });
                setLogPanel(again ? { mode: "pick", carryOver } : null);
              }}
            />
          ) : null}
        </Sheet>

        <Sheet
          visible={goalModal !== null}
          title={goalModal?.goal ? "Hedefi düzenle" : `${definition.label} hedefi`}
          onClose={() => setGoalModal(null)}
        >
          {goalModal ? (
            <GoalForm
              key={
                goalModal.goal?.id ?? `${goalModal.preset?.metric ?? "new"}-${goalModal.preset?.period ?? "default"}`
              }
              subjects={curriculum.data ?? []}
              existingGoals={goalsQuery.data ?? []}
              initialGoal={goalModal.goal}
              initialPreset={goalModal.preset}
              saving={createGoal.isPending || updateGoal.isPending}
              errorMessage={goalError}
              onSave={handleSaveGoal}
            />
          ) : null}
        </Sheet>

        <Sheet visible={manageOpen} title="Sınavlarım" onClose={() => setManageOpen(false)}>
          {manageOpen ? (
            <ExamSwitcher
              preferences={preferences}
              active={examType}
              onSwitch={kind => {
                if (kind !== examType) update.mutate({ ...preferences, active: kind });
                setManageOpen(false);
              }}
              onDone={() => setManageOpen(false)}
            />
          ) : null}
        </Sheet>
      </View>
    </TabBarScreenProvider>
  );
}

type ExamSwitcherProps = {
  preferences: ExamPreferences;
  active: ExamKind;
  onSwitch: (kind: ExamKind) => void;
  onDone: () => void;
};

/** Tek giriş noktası: hazırlanılan sınavlar arasında geçiş; altında sınav ekleme/çıkarma. */
function ExamSwitcher({ preferences, active, onSwitch, onDone }: ExamSwitcherProps) {
  const [editing, setEditing] = useState(false);
  if (editing) return <ManageExams preferences={preferences} onDone={onDone} />;
  return (
    <View style={styles.manage}>
      {preferences.exams.map(kind => {
        const selected = kind === active;
        return (
          <Pressable
            key={kind}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onSwitch(kind)}
            style={({ pressed }) => [
              styles.examOption,
              selected && styles.examOptionSelected,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.examOptionCopy}>
              <Text style={styles.examOptionTitle}>{EXAM_DEFINITIONS[kind].label}</Text>
              <Text style={styles.muted}>{EXAM_DEFINITIONS[kind].title}</Text>
            </View>
            <Ionicons
              name={selected ? "radio-button-on" : "radio-button-off"}
              size={24}
              color={selected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
            />
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        onPress={() => setEditing(true)}
        style={({ pressed }) => [styles.editExams, pressed && styles.pressed]}
      >
        <Ionicons name="add-circle-outline" size={22} color={mobileTheme.colors.primaryDeep} />
        <Text style={styles.editExamsText}>Sınav ekle veya çıkar</Text>
      </Pressable>
    </View>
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
        onToggle={kind =>
          setSelected(current => (current.includes(kind) ? current.filter(item => item !== kind) : [...current, kind]))
        }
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

const styles = themedStyles(() => ({
  root: { flex: 1, backgroundColor: mobileTheme.colors.background },
  workspace: { flex: 1, backgroundColor: mobileTheme.colors.background },
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  headerWrapper: { paddingHorizontal: 20, paddingTop: 16 },
  tabScrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, gap: 20 },
  pressed: { opacity: 0.7 },
  manage: { gap: 10 },
  examOption: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  examOptionSelected: { borderColor: mobileTheme.colors.primary },
  examOptionCopy: { flex: 1, gap: 2 },
  examOptionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  editExams: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 4,
  },
  editExamsText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.primaryDeep },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
