import { useCallback, useMemo, useState } from "react";
import { Alert, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { CourseDto } from "@personalhub/api-client";
import {
  DEFAULT_COURSE_SETTINGS,
  generateCoursePeriodSlots,
  logicalDayKey,
  logicalMinutesOfDay,
  type CourseSettingsData,
} from "@personalhub/shared";
import { TabBarScreenProvider } from "@/components/Screen";
import { TabPager } from "@/components/TabPager";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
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
  useUpsertCourseSlot,
  type CourseColorKey,
} from "./api";
import { CourseCreateSheet } from "./CourseCreateSheet";
import { CourseEditorModal } from "./CourseEditorModal";
import { CourseExamEditorSheet } from "./CourseExamEditorSheet";
import { useCourseExamPreferences, useUpdateCourseExamPreferences, type CourseExamDate } from "./courseExamPreferences";
import { CourseExamsTab } from "./CourseExamsTab";
import { CourseHomeworkEditorSheet } from "./CourseHomeworkEditorSheet";
import {
  useCourseHomeworkPreferences,
  useUpdateCourseHomeworkPreferences,
  type CourseHomework,
} from "./courseHomeworkPreferences";
import { CourseHomeworkTab } from "./CourseHomeworkTab";
import { CourseManagementTab } from "./CourseManagementTab";
import { CoursesBottomNav, type CourseTab } from "./CoursesBottomNav";
import { CoursesOverviewTab } from "./CoursesOverviewTab";
import { CoursesTimeline } from "./CoursesTimeline";

const COURSE_TABS: readonly CourseTab[] = ["overview", "timetable", "courses", "homework", "exams"];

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
  const insets = useSafeAreaInsets();
  const now = useNow();
  const todayDayOfWeek = toCourseDayOfWeekFromDateKey(logicalDayKey(now));
  const nowMinutes = logicalMinutesOfDay(now);

  const overviewQuery = useCoursesOverview();
  const examPreferencesQuery = useCourseExamPreferences();
  const updateExamPreferencesMutation = useUpdateCourseExamPreferences();
  const homeworkPreferencesQuery = useCourseHomeworkPreferences();
  const updateHomeworkPreferencesMutation = useUpdateCourseHomeworkPreferences();

  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();
  const upsertSlotMutation = useUpsertCourseSlot();
  const deleteSlotMutation = useDeleteCourseSlot();

  const [activeTab, setActiveTab] = useState<CourseTab>("overview");
  const [selectedDay, setSelectedDay] = useState<number>(todayDayOfWeek);
  const [examEditorOpen, setExamEditorOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<CourseExamDate | null>(null);
  const [homeworkEditorOpen, setHomeworkEditorOpen] = useState(false);
  const [editingHomework, setEditingHomework] = useState<CourseHomework | null>(null);
  const [courseCreateOpen, setCourseCreateOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseDto | null>(null);
  const [editorPeriodIndex, setEditorPeriodIndex] = useState<number | null>(null);
  const [toast, setToast] = useState<UndoToastState>(null);

  const dismissToast = useCallback(() => setToast(null), []);

  const settings: CourseSettingsData = overviewQuery.data?.settings ?? DEFAULT_COURSE_SETTINGS;

  const serverSlots = overviewQuery.data?.slots;
  const slots = useMemo(
    () => generateCoursePeriodSlots(settings, selectedDay, serverSlots ?? []),
    [settings, selectedDay, serverSlots]
  );

  const editingSlot = useMemo(
    () => (editorPeriodIndex !== null ? (slots.find(slot => slot.periodIndex === editorPeriodIndex) ?? null) : null),
    [editorPeriodIndex, slots]
  );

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

  const handleSaveCourse = async (draft: {
    id?: string;
    name: string;
    teacher?: string;
    room?: string;
    color: CourseColorKey;
  }) => {
    try {
      if (draft.id) {
        await updateCourseMutation.mutateAsync({
          id: draft.id,
          payload: {
            name: draft.name,
            teacher: draft.teacher ?? null,
            room: draft.room ?? null,
            color: draft.color,
          },
        });
        setToast({ id: `course-upd-${Date.now()}`, message: `"${draft.name}" dersi güncellendi.` });
      } else {
        await createCourseMutation.mutateAsync({
          name: draft.name,
          teacher: draft.teacher,
          room: draft.room,
          color: draft.color,
        });
        setToast({ id: `course-create-${Date.now()}`, message: `"${draft.name}" dersi tanımlandı.` });
      }
      setEditingCourse(null);
    } catch (error) {
      setToast({
        id: `course-err-${Date.now()}`,
        message: getMutationError(error, draft.id ? "Ders güncellenemedi." : "Ders eklenemedi."),
      });
    }
  };

  const handleDeleteCourseWithConfirm = (course: CourseDto) => {
    Alert.alert(
      "Dersi Sil",
      `"${course.name}" dersini ve haftalık programdaki tüm saatlerini silmek istediğinize emin misiniz?`,
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: () => {
            void handleDeleteCourse(course.id);
          },
        },
      ]
    );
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
      const msg =
        exam.score !== undefined
          ? `"${exam.courseName}" sınav / quiz sonucu kaydedildi.`
          : `"${exam.courseName}" sınav tarihi kaydedildi.`;
      setToast({ id: `exam-${Date.now()}`, message: msg });
    } catch {
      setToast({ id: `exam-err-${Date.now()}`, message: "Sınav kaydı tamamlanamadı." });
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

  const handleSaveHomework = async (hw: CourseHomework) => {
    const currentList = homeworkPreferencesQuery.data?.homeworkList ?? [];
    const exists = currentList.some(h => h.id === hw.id);
    const updated = exists ? currentList.map(h => (h.id === hw.id ? hw : h)) : [...currentList, hw];

    try {
      await updateHomeworkPreferencesMutation.mutateAsync({ homeworkList: updated });
      setToast({ id: `hw-${Date.now()}`, message: `"${hw.title}" ödevi kaydedildi.` });
    } catch {
      setToast({ id: `hw-err-${Date.now()}`, message: "Ödev kaydedilemedi." });
    }
  };

  const handleDeleteHomework = async (id: string) => {
    const currentList = homeworkPreferencesQuery.data?.homeworkList ?? [];
    const updated = currentList.filter(h => h.id !== id);
    try {
      await updateHomeworkPreferencesMutation.mutateAsync({ homeworkList: updated });
      setToast({ id: `hw-del-${Date.now()}`, message: "Ödev silindi." });
    } catch {
      setToast({ id: `hw-del-err-${Date.now()}`, message: "Silinemedi." });
    }
  };

  const handleToggleHomeworkComplete = async (id: string) => {
    const currentList = homeworkPreferencesQuery.data?.homeworkList ?? [];
    const updated = currentList.map(h => {
      if (h.id !== id) return h;
      const nextCompleted = !h.completed;
      return {
        ...h,
        completed: nextCompleted,
        completedAt: nextCompleted ? new Date().toISOString() : undefined,
      };
    });

    try {
      await updateHomeworkPreferencesMutation.mutateAsync({ homeworkList: updated });
    } catch {
      setToast({ id: `hw-toggle-err-${Date.now()}`, message: "Durum güncellenemedi." });
    }
  };

  const isSubmittingModal =
    createCourseMutation.isPending ||
    updateCourseMutation.isPending ||
    upsertSlotMutation.isPending ||
    deleteSlotMutation.isPending ||
    deleteCourseMutation.isPending;

  const handleFabPress = () => {
    if (activeTab === "courses") {
      setEditingCourse(null);
      setCourseCreateOpen(true);
      return;
    }
    if (activeTab === "homework") {
      setEditingHomework(null);
      setHomeworkEditorOpen(true);
      return;
    }
    if (activeTab === "exams") {
      setEditingExam(null);
      setExamEditorOpen(true);
      return;
    }
    setEditingCourse(null);
    setCourseCreateOpen(true);
  };

  const fabConfig =
    activeTab === "courses"
      ? { label: "Ders Ekle", hint: "Yeni ders tanımlama formunu açar" }
      : activeTab === "homework"
        ? { label: "Ödev Ekle", hint: "Yeni ders ödevi veya proje ekleme formunu açar" }
        : activeTab === "exams"
          ? { label: "Sınav / Not Ekle", hint: "Yeni sınav, quiz veya not ekleme formunu açar" }
          : { label: "Ders Ekle", hint: "Yeni ders tanımlama formunu açar" };

  const showFab = activeTab === "courses" || activeTab === "timetable";

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
          <OfflineBanner />
          <View style={styles.headerWrapper}>
            <ScreenHeader showBack title="Dersler" />
          </View>

          <QueryState query={overviewQuery}>
            {data => {
              const courseOptions = data.courses.map(c => ({ id: c.id, name: c.name }));
              const examDates = examPreferencesQuery.data?.examDates ?? [];
              const homeworkList = homeworkPreferencesQuery.data?.homeworkList ?? [];

              return (
                <View style={styles.workspace}>
                  <TabPager tabs={COURSE_TABS} activeTab={activeTab} onSelectTab={setActiveTab}>
                    {tab => (
                      <ScrollView
                        contentContainerStyle={[styles.tabScrollContent, { paddingBottom: 88 }]}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                          tab === "overview" ? (
                            <RefreshControl
                              refreshing={overviewQuery.isRefetching}
                              onRefresh={() => void overviewQuery.refetch()}
                              tintColor={mobileTheme.colors.primary}
                              colors={[mobileTheme.colors.primary]}
                            />
                          ) : undefined
                        }
                      >
                        {tab === "overview" && (
                          <CoursesOverviewTab
                            slots={serverSlots ?? []}
                            settings={settings}
                            homeworkList={homeworkList}
                            examDates={examDates}
                            onNavigateTab={setActiveTab}
                            onAddHomework={() => {
                              setEditingHomework(null);
                              setHomeworkEditorOpen(true);
                            }}
                            onAddExam={() => {
                              setEditingExam(null);
                              setExamEditorOpen(true);
                            }}
                            onToggleHomeworkComplete={id => void handleToggleHomeworkComplete(id)}
                          />
                        )}

                        {tab === "timetable" && (
                          <>
                            <View style={styles.dayBar}>
                              {DAY_TABS.map(dTab => {
                                const active = dTab.dayOfWeek === selectedDay;
                                const isToday = dTab.dayOfWeek === todayDayOfWeek;
                                return (
                                  <Pressable
                                    key={dTab.dayOfWeek}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    accessibilityLabel={`${dTab.full}${isToday ? " (Bugün)" : ""}`}
                                    onPress={() => setSelectedDay(dTab.dayOfWeek)}
                                    style={[styles.dayChip, active && styles.dayChipActive]}
                                  >
                                    <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
                                      {dTab.short}
                                    </Text>
                                    {isToday && <View style={[styles.todayDot, active && styles.todayDotActive]} />}
                                  </Pressable>
                                );
                              })}
                            </View>

                            <CoursesTimeline
                              slots={slots}
                              nowMinutes={selectedDay === todayDayOfWeek ? nowMinutes : undefined}
                              lessonDurationMinutes={settings.lessonDurationMinutes}
                              onStartFocus={() => setEditorPeriodIndex(slots[0]?.periodIndex ?? 1)}
                              onEditSlot={slot => setEditorPeriodIndex(slot.periodIndex)}
                            />
                          </>
                        )}

                        {tab === "courses" && (
                          <CourseManagementTab
                            courses={data.courses}
                            slots={serverSlots ?? []}
                            onAddCourse={() => {
                              setEditingCourse(null);
                              setCourseCreateOpen(true);
                            }}
                            onEditCourse={course => {
                              setEditingCourse(course);
                              setCourseCreateOpen(true);
                            }}
                            onDeleteCourse={course => handleDeleteCourseWithConfirm(course)}
                          />
                        )}

                        {tab === "homework" && (
                          <CourseHomeworkTab
                            homeworkList={homeworkList}
                            onAddHomework={() => {
                              setEditingHomework(null);
                              setHomeworkEditorOpen(true);
                            }}
                            onEditHomework={hw => {
                              setEditingHomework(hw);
                              setHomeworkEditorOpen(true);
                            }}
                            onDeleteHomework={id => void handleDeleteHomework(id)}
                            onToggleComplete={id => void handleToggleHomeworkComplete(id)}
                          />
                        )}

                        {tab === "exams" && (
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
                          />
                        )}
                      </ScrollView>
                    )}
                  </TabPager>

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
                    editingCourse={editingCourse}
                    onClose={() => {
                      setCourseCreateOpen(false);
                      setEditingCourse(null);
                    }}
                    onSave={draft => void handleSaveCourse(draft)}
                  />

                  <CourseHomeworkEditorSheet
                    visible={homeworkEditorOpen}
                    courses={courseOptions}
                    editingHomework={editingHomework}
                    onClose={() => {
                      setHomeworkEditorOpen(false);
                      setEditingHomework(null);
                    }}
                    onSave={hw => void handleSaveHomework(hw)}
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
                </View>
              );
            }}
          </QueryState>

          <UndoToast toast={toast} onDismiss={dismissToast} />
        </SafeAreaView>

        {/* Sağ altta yüzen dairesel Hızlı Ekle (FAB) butonu */}
        {showFab && (
          <FloatingActionButton
            label={fabConfig.label}
            hint={fabConfig.hint}
            onPress={handleFabPress}
            bottomOffset={68 + insets.bottom + 16}
          />
        )}

        {/* Bağlamsal Alt Gezinme Barı */}
        <CoursesBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      </View>
    </TabBarScreenProvider>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1, backgroundColor: mobileTheme.colors.background },
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  headerWrapper: { paddingHorizontal: 20, paddingTop: 16 },
  workspace: { flex: 1, backgroundColor: mobileTheme.colors.background },
  tabScrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, gap: 16 },
  contentCol: { gap: 14 },
  dayBar: { flexDirection: "row", gap: 6 },
  dayChip: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  dayChipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  dayChipText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  dayChipTextActive: { color: mobileTheme.colors.onPrimary },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.primary,
  },
  todayDotActive: {
    backgroundColor: mobileTheme.colors.onPrimary,
  },
}));
