import { Ionicons } from "@expo/vector-icons";
import { useCallback, useMemo, useState } from "react";
import { Pressable, RefreshControl, Text, View } from "react-native";
import {
  DEFAULT_COURSE_SETTINGS,
  generateCoursePeriodSlots,
  logicalDayKey,
  logicalMinutesOfDay,
  parseClock,
  type CoursePeriodSlot,
  type CourseSettingsData,
} from "@personalhub/shared";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import {
  toCourseDayOfWeekFromDateKey,
  useCoursesOverview,
  useCreateCourse,
  useDeleteCourse,
  useDeleteCourseSlot,
  useUpdateCourse,
  useUpdateCourseSettings,
  useUpsertCourseSlot,
  type CourseColorKey,
} from "./api";
import { CourseCreateSheet } from "./CourseCreateSheet";
import { CourseEditorModal } from "./CourseEditorModal";
import { CourseExamEditorSheet } from "./CourseExamEditorSheet";
import { useCourseExamPreferences, useUpdateCourseExamPreferences, type CourseExamDate } from "./courseExamPreferences";
import { CourseExamsTab } from "./CourseExamsTab";
import { CourseFocusModal, type StudyActivityKind } from "./CourseFocusModal";
import { CourseLiveBanner } from "./CourseLiveBanner";
import { CourseRecordHub } from "./CourseRecordHub";
import { CoursesBottomNav, type CourseTab } from "./CoursesBottomNav";
import { CourseSettingsWizard } from "./CourseSettingsWizard";
import { CoursesTimeline } from "./CoursesTimeline";

const DAY_TABS: readonly { dayOfWeek: number; short: string; full: string }[] = [
  { dayOfWeek: 0, short: "Pzt", full: "Pazartesi" },
  { dayOfWeek: 1, short: "Sal", full: "Salı" },
  { dayOfWeek: 2, short: "Çar", full: "Çarşamba" },
  { dayOfWeek: 3, short: "Per", full: "Perşembe" },
  { dayOfWeek: 4, short: "Cum", full: "Cuma" },
  { dayOfWeek: 5, short: "Cmt", full: "Cumartesi" },
  { dayOfWeek: 6, short: "Paz", full: "Pazar" },
];

export function CoursesScreen() {
  const now = useNow();
  const todayDayOfWeek = toCourseDayOfWeekFromDateKey(logicalDayKey(now));
  const nowMinutes = logicalMinutesOfDay(now);

  const overviewQuery = useCoursesOverview();
  const examPreferencesQuery = useCourseExamPreferences();
  const updateExamPreferencesMutation = useUpdateCourseExamPreferences();

  const updateSettingsMutation = useUpdateCourseSettings();
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();
  const upsertSlotMutation = useUpsertCourseSlot();
  const deleteSlotMutation = useDeleteCourseSlot();

  const [activeTab, setActiveTab] = useState<CourseTab>("timetable");
  const [selectedDay, setSelectedDay] = useState<number>(todayDayOfWeek);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [recordHubOpen, setRecordHubOpen] = useState(false);
  const [examEditorOpen, setExamEditorOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<CourseExamDate | null>(null);
  const [courseCreateOpen, setCourseCreateOpen] = useState(false);
  const [editorPeriodIndex, setEditorPeriodIndex] = useState<number | null>(null);
  const [toast, setToast] = useState<UndoToastState>(null);
  const [optimisticSettings, setOptimisticSettings] = useState<CourseSettingsData | null>(null);

  const [focusModal, setFocusModal] = useState<{
    visible: boolean;
    title: string;
    subtitle: string;
    activityKind: StudyActivityKind;
    focusMinutes: number;
    breakMinutes: number;
  }>({
    visible: false,
    title: "Ders Çalışma",
    subtitle: "40 dk ders · 10 dk teneffüs",
    activityKind: "course",
    focusMinutes: 40,
    breakMinutes: 10,
  });

  const dismissToast = useCallback(() => setToast(null), []);

  const settings: CourseSettingsData = optimisticSettings ?? overviewQuery.data?.settings ?? DEFAULT_COURSE_SETTINGS;

  const serverSlots = overviewQuery.data?.slots;
  const slots = useMemo(
    () => generateCoursePeriodSlots(settings, selectedDay, serverSlots ?? []),
    [settings, selectedDay, serverSlots]
  );

  const liveSlot = useMemo(() => {
    if (selectedDay !== todayDayOfWeek) return undefined;
    return slots.find(slot => {
      const startMin = parseClock(slot.startTime);
      const endMin = parseClock(slot.endTime);
      return startMin !== null && endMin !== null && nowMinutes >= startMin && nowMinutes < endMin;
    });
  }, [selectedDay, todayDayOfWeek, slots, nowMinutes]);

  const bannerSlot = useMemo(
    () => liveSlot ?? slots.find(slot => slot.assignment !== null) ?? slots[0],
    [liveSlot, slots]
  );

  const editingSlot = useMemo(
    () => (editorPeriodIndex !== null ? (slots.find(slot => slot.periodIndex === editorPeriodIndex) ?? null) : null),
    [editorPeriodIndex, slots]
  );

  const handleSettingsChange = async (next: CourseSettingsData) => {
    setOptimisticSettings(next);
    try {
      await updateSettingsMutation.mutateAsync(next);
      setToast({ id: `settings-${Date.now()}`, message: "Zil ve teneffüs ayarları güncellendi." });
      setWizardOpen(false);
    } catch (error) {
      setToast({ id: `settings-err-${Date.now()}`, message: getMutationError(error, "Ayarlar kaydedilemedi.") });
    } finally {
      setOptimisticSettings(null);
    }
  };

  const handleAssignExistingCourse = async (courseId: string) => {
    if (editorPeriodIndex === null) return;
    try {
      await upsertSlotMutation.mutateAsync({
        dayOfWeek: selectedDay,
        periodIndex: editorPeriodIndex,
        courseId,
      });
      setEditorPeriodIndex(null);
      setToast({ id: `slot-assign-${Date.now()}`, message: "Ders saate atandı." });
    } catch (error) {
      setToast({ id: `slot-assign-err-${Date.now()}`, message: getMutationError(error, "Ders atanamadı.") });
    }
  };

  const handleSaveCourseAndAssign = async (draft: {
    courseId?: string;
    name: string;
    teacher: string | null;
    room: string | null;
    color: CourseColorKey;
  }) => {
    if (editorPeriodIndex === null) return;
    try {
      let targetCourseId = draft.courseId;
      if (targetCourseId) {
        await updateCourseMutation.mutateAsync({
          id: targetCourseId,
          payload: {
            name: draft.name,
            teacher: draft.teacher,
            room: draft.room,
            color: draft.color,
          },
        });
      } else {
        const created = await createCourseMutation.mutateAsync({
          name: draft.name,
          teacher: draft.teacher,
          room: draft.room,
          color: draft.color,
        });
        targetCourseId = created.id;
      }

      await upsertSlotMutation.mutateAsync({
        dayOfWeek: selectedDay,
        periodIndex: editorPeriodIndex,
        courseId: targetCourseId,
      });
      setEditorPeriodIndex(null);
      setToast({ id: `slot-save-${Date.now()}`, message: "Ders kaydedildi ve programa eklendi." });
    } catch (error) {
      setToast({ id: `slot-save-err-${Date.now()}`, message: getMutationError(error, "İşlem tamamlanamadı.") });
    }
  };

  const handleCreateCourseOnly = async (draft: {
    name: string;
    teacher?: string;
    room?: string;
    color: CourseColorKey;
  }) => {
    try {
      await createCourseMutation.mutateAsync(draft);
      setToast({ id: `course-create-${Date.now()}`, message: `"${draft.name}" dersi tanımlandı.` });
    } catch (error) {
      setToast({ id: `course-create-err-${Date.now()}`, message: getMutationError(error, "Ders eklenemedi.") });
    }
  };

  const handleRemoveFromSlot = async (slotId: string) => {
    try {
      await deleteSlotMutation.mutateAsync(slotId);
      setEditorPeriodIndex(null);
      setToast({ id: `slot-del-${Date.now()}`, message: "Ders bu saatten kaldırıldı." });
    } catch (error) {
      setToast({ id: `slot-del-err-${Date.now()}`, message: getMutationError(error, "Kaldırılamadı.") });
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await deleteCourseMutation.mutateAsync(courseId);
      setEditorPeriodIndex(null);
      setToast({ id: `course-del-${Date.now()}`, message: "Ders ve programdaki yerleri silindi." });
    } catch (error) {
      setToast({ id: `course-del-err-${Date.now()}`, message: getMutationError(error, "Ders silinemedi.") });
    }
  };

  const handleSaveExamDate = async (exam: CourseExamDate) => {
    const currentList = examPreferencesQuery.data?.examDates ?? [];
    const exists = currentList.some(e => e.id === exam.id);
    const updated = exists ? currentList.map(e => (e.id === exam.id ? exam : e)) : [...currentList, exam];

    try {
      await updateExamPreferencesMutation.mutateAsync({ examDates: updated });
      setToast({ id: `exam-${Date.now()}`, message: `"${exam.courseName}" sınav tarihi kaydedildi.` });
    } catch {
      setToast({ id: `exam-err-${Date.now()}`, message: "Sınav tarihi kaydedilemedi." });
    }
  };

  const handleDeleteExamDate = async (id: string) => {
    const currentList = examPreferencesQuery.data?.examDates ?? [];
    const updated = currentList.filter(e => e.id !== id);
    try {
      await updateExamPreferencesMutation.mutateAsync({ examDates: updated });
      setToast({ id: `exam-del-${Date.now()}`, message: "Sınav tarihi silindi." });
    } catch {
      setToast({ id: `exam-del-err-${Date.now()}`, message: "Silinemedi." });
    }
  };

  const openFocusForSlot = (slot: CoursePeriodSlot) => {
    const lessonTitle = slot.assignment ? slot.assignment.courseName : `${slot.periodIndex}. Ders Saati`;
    setFocusModal({
      visible: true,
      title: lessonTitle,
      subtitle: slot.assignment?.room ?? `${slot.startTime} - ${slot.endTime}`,
      activityKind: "course",
      focusMinutes: settings.lessonDurationMinutes,
      breakMinutes: slot.breakDurationMinutes > 0 ? slot.breakDurationMinutes : 10,
    });
  };

  const openFocusForExam = (exam: CourseExamDate) => {
    setFocusModal({
      visible: true,
      title: `${exam.courseName} Sınav Çalışması`,
      subtitle: `${exam.dateKey} Sınav Hazırlığı`,
      activityKind: "exam",
      focusMinutes: 40,
      breakMinutes: 10,
    });
  };

  const isSubmittingModal =
    createCourseMutation.isPending ||
    updateCourseMutation.isPending ||
    upsertSlotMutation.isPending ||
    deleteSlotMutation.isPending ||
    deleteCourseMutation.isPending;

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <Screen
          refreshControl={
            <RefreshControl
              refreshing={overviewQuery.isRefetching}
              onRefresh={() => void overviewQuery.refetch()}
              tintColor={mobileTheme.colors.primary}
              colors={[mobileTheme.colors.primary]}
            />
          }
        >
          <ScreenHeader
            title="Dersler"
            subtitle="Ders programı, zil saatleri ve sınav takvimi"
            trailing={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Zil ve teneffüs saatlerini düzenle"
                onPress={() => setWizardOpen(prev => !prev)}
                style={[styles.settingsToggleBtn, wizardOpen && styles.settingsToggleBtnActive]}
              >
                <Ionicons
                  name={wizardOpen ? "close" : "timer-outline"}
                  size={18}
                  color={wizardOpen ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
                />
                <Text style={[styles.settingsToggleText, wizardOpen && styles.settingsToggleTextActive]}>
                  {wizardOpen ? "Kapat" : "Zil Düzeni"}
                </Text>
              </Pressable>
            }
          />

          <QueryState query={overviewQuery}>
            {data => {
              const courseOptions = data.courses.map(c => ({ id: c.id, name: c.name }));
              const examDates = examPreferencesQuery.data?.examDates ?? [];

              return (
                <View style={styles.contentCol}>
                  {activeTab === "timetable" && (
                    <>
                      <CourseLiveBanner
                        bannerSlot={bannerSlot}
                        isLive={liveSlot !== undefined}
                        onStartFocus={openFocusForSlot}
                        onEditSlot={slot => setEditorPeriodIndex(slot.periodIndex)}
                        onOpenQuickStudy={(kind, title, focusMin, breakMin) =>
                          setFocusModal({
                            visible: true,
                            title,
                            subtitle: `${focusMin} dk çalış · ${breakMin} dk dinlen · tekrar başla`,
                            activityKind: kind,
                            focusMinutes: focusMin,
                            breakMinutes: breakMin,
                          })
                        }
                      />

                      <View style={styles.dayBar}>
                        {DAY_TABS.map(tab => {
                          const active = tab.dayOfWeek === selectedDay;
                          const isToday = tab.dayOfWeek === todayDayOfWeek;
                          return (
                            <Pressable
                              key={tab.dayOfWeek}
                              accessibilityRole="button"
                              accessibilityState={{ selected: active }}
                              accessibilityLabel={`${tab.full}${isToday ? " (Bugün)" : ""}`}
                              onPress={() => setSelectedDay(tab.dayOfWeek)}
                              style={[styles.dayChip, active && styles.dayChipActive]}
                            >
                              <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>{tab.short}</Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      {wizardOpen && (
                        <CourseSettingsWizard
                          settings={settings}
                          isSaving={updateSettingsMutation.isPending}
                          onChange={next => void handleSettingsChange(next)}
                        />
                      )}

                      <CoursesTimeline
                        slots={slots}
                        nowMinutes={selectedDay === todayDayOfWeek ? nowMinutes : undefined}
                        lessonDurationMinutes={settings.lessonDurationMinutes}
                        onStartFocus={openFocusForSlot}
                        onEditSlot={slot => setEditorPeriodIndex(slot.periodIndex)}
                      />
                    </>
                  )}

                  {activeTab === "exams" && (
                    <CourseExamsTab
                      examDates={examDates}
                      onAddExam={() => {
                        setEditingExam(null);
                        setExamEditorOpen(true);
                      }}
                      onEditExam={exam => {
                        setEditingExam(exam);
                        setExamEditorOpen(true);
                      }}
                      onDeleteExam={id => void handleDeleteExamDate(id)}
                      onFocusExam={openFocusForExam}
                    />
                  )}

                  {activeTab === "focus" && (
                    <View style={styles.focusTabPrompt}>
                      <Ionicons name="timer" size={48} color={mobileTheme.colors.primary} />
                      <Text style={styles.focusPromptTitle}>Odaklanma & Ders Sayacı</Text>
                      <Text style={styles.focusPromptSubtitle}>
                        40 dakika çalışma + 10 dakika mola (veya zil saatinize göre) serbest odaklanma oturumu başlatın.
                      </Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Ders odak sayacını başlat"
                        onPress={() =>
                          setFocusModal({
                            visible: true,
                            title: "Ders Odaklanma",
                            subtitle: "Serbest Çalışma Oturumu",
                            activityKind: "course",
                            focusMinutes: settings.lessonDurationMinutes || 40,
                            breakMinutes: settings.breakDurationMinutes || 10,
                          })
                        }
                        style={styles.focusStartBtn}
                      >
                        <Ionicons name="play" size={18} color={mobileTheme.colors.onPrimary} />
                        <Text style={styles.focusStartBtnText}>Sayacı Başlat</Text>
                      </Pressable>
                    </View>
                  )}

                  {activeTab === "settings" && (
                    <CourseSettingsWizard
                      settings={settings}
                      isSaving={updateSettingsMutation.isPending}
                      onChange={next => void handleSettingsChange(next)}
                    />
                  )}

                  <CourseEditorModal
                    key={`${editingSlot?.periodIndex ?? "none"}-${editingSlot?.assignment?.id ?? "empty"}`}
                    visible={editorPeriodIndex !== null}
                    slot={editingSlot}
                    courses={data.courses}
                    isSubmitting={isSubmittingModal}
                    onClose={() => setEditorPeriodIndex(null)}
                    onAssignExistingCourse={courseId => void handleAssignExistingCourse(courseId)}
                    onSaveCourseAndAssign={draft => void handleSaveCourseAndAssign(draft)}
                    onRemoveFromSlot={slotId => void handleRemoveFromSlot(slotId)}
                    onDeleteCourse={courseId => void handleDeleteCourse(courseId)}
                  />

                  <CourseCreateSheet
                    visible={courseCreateOpen}
                    onClose={() => setCourseCreateOpen(false)}
                    onSave={draft => void handleCreateCourseOnly(draft)}
                  />

                  <CourseExamEditorSheet
                    visible={examEditorOpen}
                    courses={courseOptions}
                    editingExam={editingExam}
                    onClose={() => {
                      setExamEditorOpen(false);
                      setEditingExam(null);
                    }}
                    onSave={exam => void handleSaveExamDate(exam)}
                  />

                  <CourseRecordHub
                    visible={recordHubOpen}
                    courses={courseOptions}
                    onClose={() => setRecordHubOpen(false)}
                    onOpenAddExam={() => {
                      setEditingExam(null);
                      setExamEditorOpen(true);
                    }}
                    onOpenCreateCourse={() => setCourseCreateOpen(true)}
                    onStartFocus={() =>
                      setFocusModal({
                        visible: true,
                        title: "Ders Çalışma",
                        subtitle: "40 dk ders · 10 dk mola",
                        activityKind: "course",
                        focusMinutes: settings.lessonDurationMinutes || 40,
                        breakMinutes: settings.breakDurationMinutes || 10,
                      })
                    }
                    onOpenSettings={() => setWizardOpen(true)}
                  />

                  <CourseFocusModal
                    key={`${focusModal.title}-${focusModal.activityKind}-${focusModal.focusMinutes}-${focusModal.breakMinutes}`}
                    visible={focusModal.visible}
                    initialTitle={focusModal.title}
                    initialSubtitle={focusModal.subtitle}
                    initialActivityKind={focusModal.activityKind}
                    initialFocusMinutes={focusModal.focusMinutes}
                    initialBreakMinutes={focusModal.breakMinutes}
                    onClose={() => setFocusModal(prev => ({ ...prev, visible: false }))}
                  />
                </View>
              );
            }}
          </QueryState>

          <UndoToast toast={toast} onDismiss={dismissToast} />
        </Screen>

        {/* Bağlamsal Alt Gezinme Barı */}
        <CoursesBottomNav activeTab={activeTab} onSelectTab={setActiveTab} onQuickAdd={() => setRecordHubOpen(true)} />
      </View>
    </TabBarScreenProvider>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1 },
  contentCol: { gap: 12 },
  settingsToggleBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  settingsToggleBtnActive: { backgroundColor: mobileTheme.colors.primary },
  settingsToggleText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  settingsToggleTextActive: { color: mobileTheme.colors.onPrimary },
  dayBar: { flexDirection: "row", gap: 8 },
  dayChip: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dayChipActive: { backgroundColor: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary },
  dayChipText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  dayChipTextActive: { color: mobileTheme.colors.onPrimary },
  focusTabPrompt: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.xl,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 12,
  },
  focusPromptTitle: {
    ...mobileTheme.type.heading,
    fontSize: 18,
    color: mobileTheme.colors.text,
  },
  focusPromptSubtitle: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  focusStartBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: mobileTheme.radius.full,
    marginTop: 8,
  },
  focusStartBtnText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.onPrimary,
  },
}));
