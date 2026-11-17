import { Pressable, Text, View } from "react-native";
import type { CourseDto, CourseSlotDto } from "@personalhub/api-client";
import type { CourseSettingsData } from "@personalhub/shared";
import type { UndoToastState } from "@/components/ui/UndoToast";
import { mobileTheme, themedStyles } from "@/theme";
import { CourseBellScheduleSheet } from "./CourseBellScheduleSheet";
import { CourseBellSummaryCard } from "./CourseBellSummaryCard";
import { CourseDayToolsSheet } from "./CourseDayToolsSheet";
import { CourseEditorModal } from "./CourseEditorModal";
import { CourseQuickFillBar } from "./CourseQuickFillBar";
import { CoursesTimeline } from "./CoursesTimeline";
import { useCourseTimetableActions } from "./useCourseTimetableActions";

interface CourseTimetableTabProps {
  courses: readonly CourseDto[];
  serverSlots: readonly CourseSlotDto[];
  settings: CourseSettingsData;
  settingsUpdatedAt: string;
  todayDayOfWeek: number;
  nowMinutes: number;
  onToast: (toast: UndoToastState) => void;
}

export function CourseTimetableTab({
  courses,
  serverSlots,
  settings,
  settingsUpdatedAt,
  todayDayOfWeek,
  nowMinutes,
  onToast,
}: CourseTimetableTabProps) {
  const actions = useCourseTimetableActions({
    settings,
    serverSlots,
    todayDayOfWeek,
    onToast,
  });

  const paintingCourse = courses.find(course => course.id === actions.paintingCourseId) ?? null;
  const selectedDayLessonCount = actions.slots.filter(slot => slot.assignment !== null).length;
  const hasHiddenWeekend = actions.visibleDays.length < 7;

  return (
    <>
      <CourseBellSummaryCard
        settings={settings}
        isFirstRun={serverSlots.length === 0}
        onEdit={() => actions.setBellSheetOpen(true)}
      />

      <View style={styles.dayBar}>
        {actions.visibleDays.map(dTab => {
          const active = dTab.dayOfWeek === actions.effectiveSelectedDay;
          const isToday = dTab.dayOfWeek === todayDayOfWeek;
          return (
            <Pressable
              key={dTab.dayOfWeek}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${dTab.full}${isToday ? " (Bugün)" : ""}`}
              onPress={() => actions.setSelectedDay(dTab.dayOfWeek)}
              style={[styles.dayChip, active && styles.dayChipActive]}
            >
              <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>{dTab.short}</Text>
              {isToday && <View style={[styles.todayDot, active && styles.todayDotActive]} />}
            </Pressable>
          );
        })}
        {hasHiddenWeekend ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hafta sonu günlerini göster"
            onPress={() => {
              actions.setRevealWeekend(true);
              actions.setSelectedDay(5);
            }}
            style={styles.weekendToggle}
          >
            <Text style={styles.weekendToggleText}>+ H.Sonu</Text>
          </Pressable>
        ) : null}
      </View>

      <CourseQuickFillBar
        courses={courses}
        selectedCourseId={paintingCourse?.id ?? null}
        onSelectCourse={actions.setPaintingCourseId}
        onOpenDayTools={() => actions.setDayToolsOpen(true)}
      />

      <CoursesTimeline
        slots={actions.slots}
        nowMinutes={actions.effectiveSelectedDay === todayDayOfWeek ? nowMinutes : undefined}
        lessonDurationMinutes={settings.lessonDurationMinutes}
        paintingCourse={paintingCourse}
        onStartFocus={() => actions.setEditorPeriodIndex(actions.slots[0]?.periodIndex ?? 1)}
        onEditSlot={slot => actions.handleSlotPress(slot, paintingCourse)}
      />

      <CourseBellScheduleSheet
        key={`bell-${actions.bellSheetOpen ? "open" : "closed"}-${settingsUpdatedAt}`}
        visible={actions.bellSheetOpen}
        settings={settings}
        assignedPeriodIndexes={actions.assignedPeriodIndexes}
        isSaving={actions.isSavingSettings}
        onClose={() => actions.setBellSheetOpen(false)}
        onSave={next => void actions.handleSaveBellSettings(next)}
      />

      <CourseDayToolsSheet
        key={`day-tools-${actions.dayToolsOpen ? "open" : "closed"}-${actions.effectiveSelectedDay}`}
        visible={actions.dayToolsOpen}
        sourceDayOfWeek={actions.effectiveSelectedDay}
        sourceLessonCount={selectedDayLessonCount}
        daysWithLessons={actions.daysWithLessons}
        isSubmitting={actions.isApplyingDayPlans}
        onClose={() => actions.setDayToolsOpen(false)}
        onCopyToDays={targetDays => void actions.handleCopyDayToDays(targetDays)}
        onClearDay={() => void actions.handleClearSelectedDay()}
      />

      <CourseEditorModal
        key={`${actions.editingSlot?.periodIndex ?? "none"}-${actions.editingSlot?.assignment?.id ?? "empty"}`}
        visible={actions.editorPeriodIndex !== null}
        slot={actions.editingSlot}
        courses={courses}
        isSubmitting={actions.isSubmittingModal}
        onClose={() => actions.setEditorPeriodIndex(null)}
        onAssignExistingCourse={courseId => void actions.handleAssignExistingCourse(courseId)}
        onSaveCourseAndAssign={draft => void actions.handleSaveCourseAndAssign(draft)}
        onRemoveFromSlot={slotId => void actions.handleRemoveFromSlot(slotId)}
        onDeleteCourse={courseId => void actions.handleDeleteCourse(courseId)}
      />
    </>
  );
}

const styles = themedStyles(() => ({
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
  dayChipText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textSecondary },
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
  weekendToggle: {
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  weekendToggleText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
}));
