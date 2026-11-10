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
import { Screen } from "@/components/Screen";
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
import { CourseEditorModal } from "./CourseEditorModal";
import { CourseFocusModal, type StudyActivityKind } from "./CourseFocusModal";
import { CourseLiveBanner } from "./CourseLiveBanner";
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
  const updateSettingsMutation = useUpdateCourseSettings();
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();
  const upsertSlotMutation = useUpsertCourseSlot();
  const deleteSlotMutation = useDeleteCourseSlot();

  const [selectedDay, setSelectedDay] = useState<number>(todayDayOfWeek);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [optimisticSettings, setOptimisticSettings] = useState<CourseSettingsData | null>(null);
  const [editorPeriodIndex, setEditorPeriodIndex] = useState<number | null>(null);
  const [toast, setToast] = useState<UndoToastState>(null);
  const [focusModal, setFocusModal] = useState<{
    visible: boolean;
    title: string;
    subtitle: string;
    activityKind: StudyActivityKind;
    focusMinutes: number;
    breakMinutes: number;
  }>({
    visible: false,
    title: "Matematik",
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
      setOptimisticSettings(null);
    } catch (error) {
      setOptimisticSettings(null);
      setToast({
        id: `settings-err-${Date.now()}`,
        message: getMutationError(error, "Zil ayarları kaydedilemedi. Bağlantını kontrol edip tekrar dene."),
      });
    }
  };

  const handleAssignExistingCourse = async (courseId: string) => {
    if (editorPeriodIndex === null) return;
    try {
      const updatedSlot = await upsertSlotMutation.mutateAsync({
        courseId,
        dayOfWeek: selectedDay,
        periodIndex: editorPeriodIndex,
      });
      setEditorPeriodIndex(null);
      setToast({
        id: `slot-assign-${Date.now()}`,
        message: `“${updatedSlot.courseName}” ${editorPeriodIndex}. derse atandı.`,
      });
    } catch (error) {
      setToast({
        id: `slot-err-${Date.now()}`,
        message: getMutationError(error, "Ders bu saate atanamadı. Tekrar dene."),
      });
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
          payload: { name: draft.name, teacher: draft.teacher, room: draft.room, color: draft.color },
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
        courseId: targetCourseId,
        dayOfWeek: selectedDay,
        periodIndex: editorPeriodIndex,
      });
      setEditorPeriodIndex(null);
      setToast({ id: `course-save-${Date.now()}`, message: `“${draft.name}” kaydedildi.` });
    } catch (error) {
      setToast({
        id: `course-err-${Date.now()}`,
        message: getMutationError(error, "Ders kaydedilemedi. Bilgileri kontrol edip tekrar dene."),
      });
    }
  };

  const handleRemoveFromSlot = async (slotId: string) => {
    try {
      await deleteSlotMutation.mutateAsync(slotId);
      setEditorPeriodIndex(null);
      setToast({ id: `slot-del-${Date.now()}`, message: "Ders bu saatten kaldırıldı." });
    } catch (error) {
      setToast({
        id: `slot-del-err-${Date.now()}`,
        message: getMutationError(error, "Ders saatten kaldırılamadı. Tekrar dene."),
      });
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await deleteCourseMutation.mutateAsync(courseId);
      setEditorPeriodIndex(null);
      setToast({ id: `course-del-${Date.now()}`, message: "Ders ve bağlı saatleri silindi." });
    } catch (error) {
      setToast({
        id: `course-del-err-${Date.now()}`,
        message: getMutationError(error, "Ders silinemedi. Tekrar dene."),
      });
    }
  };

  const openFocusForSlot = (slot: CoursePeriodSlot) => {
    setFocusModal({
      visible: true,
      title: slot.assignment?.courseName ?? `${slot.periodIndex}. Ders Odak Oturumu`,
      subtitle: `${slot.periodIndex}. Ders (${slot.startTime} - ${slot.endTime}) · ${settings.lessonDurationMinutes} dk ders + ${
        slot.breakDurationMinutes || settings.breakDurationMinutes
      } dk mola`,
      activityKind: "course",
      focusMinutes: settings.lessonDurationMinutes,
      breakMinutes: slot.breakDurationMinutes > 0 ? slot.breakDurationMinutes : settings.breakDurationMinutes,
    });
  };

  const isSubmittingModal =
    createCourseMutation.isPending ||
    updateCourseMutation.isPending ||
    upsertSlotMutation.isPending ||
    deleteSlotMutation.isPending ||
    deleteCourseMutation.isPending;

  return (
    <View style={styles.root}>
      <Screen
        refreshControl={
          <RefreshControl
            refreshing={overviewQuery.isRefetching}
            onRefresh={() => void overviewQuery.refetch()}
            tintColor={mobileTheme.colors.primary}
          />
        }
      >
        <ScreenHeader
          showBack
          title="Dersler"
          subtitle="İlkokul, lise ve üniversite için akıllı zil, teneffüs ve Pomodoro ritmi."
          trailing={
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: wizardOpen }}
              accessibilityLabel="Zil ve süre ayarlarını aç veya kapat"
              onPress={() => setWizardOpen(prev => !prev)}
              style={[styles.settingsToggleBtn, wizardOpen && styles.settingsToggleBtnActive]}
            >
              <Ionicons
                name="options-outline"
                size={16}
                color={wizardOpen ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
              />
              <Text style={[styles.settingsToggleText, wizardOpen && styles.settingsToggleTextActive]}>
                {settings.lessonDurationMinutes}+{settings.breakDurationMinutes} dk
              </Text>
            </Pressable>
          }
        />

        <QueryState
          query={overviewQuery}
          loadingText="Ders programı yükleniyor…"
          errorFallback="Ders programı yüklenemedi. Yeniden deneyebilirsin."
        >
          {data => (
            <View style={styles.contentCol}>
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
                  const active = selectedDay === tab.dayOfWeek;
                  return (
                    <Pressable
                      key={tab.dayOfWeek}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={tab.full}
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
          )}
        </QueryState>

        <UndoToast toast={toast} onDismiss={dismissToast} />
      </Screen>
    </View>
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
}));
