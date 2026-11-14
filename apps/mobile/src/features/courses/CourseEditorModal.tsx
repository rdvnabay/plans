import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { CourseDto } from "@personalhub/api-client";
import type { CoursePeriodSlot } from "@personalhub/shared";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import { COURSE_COLOR_KEYS, COURSE_COLOR_LABELS, resolveCourseColor, type CourseColorKey } from "./api";

interface CourseEditorModalProps {
  visible: boolean;
  slot: CoursePeriodSlot | null;
  courses: readonly CourseDto[];
  isSubmitting?: boolean;
  onClose: () => void;
  onAssignExistingCourse: (courseId: string) => void;
  onSaveCourseAndAssign: (draft: {
    courseId?: string;
    name: string;
    teacher: string | null;
    room: string | null;
    color: CourseColorKey;
  }) => void;
  onRemoveFromSlot: (slotId: string) => void;
  onDeleteCourse: (courseId: string) => void;
}

const QUICK_TEMPLATES = [
  { name: "Matematik", room: "Derslik 101", teacher: "Ahmet Hoca" },
  { name: "Fizik", room: "Lab B2", teacher: "Zeynep Hoca" },
  { name: "Türk Dili ve Edebiyatı", room: "Derslik 104", teacher: "Selim Hoca" },
  { name: "İngilizce", room: "Dil Lab 1", teacher: "Elif Hoca" },
  { name: "Kimya", room: "Kimya Lab", teacher: "Murat Hoca" },
  { name: "Algoritmalar", room: "Amfi 2", teacher: "Prof. K. Kaya" },
];

export function CourseEditorModal({
  visible,
  slot,
  courses,
  isSubmitting,
  onClose,
  onAssignExistingCourse,
  onSaveCourseAndAssign,
  onRemoveFromSlot,
  onDeleteCourse,
}: CourseEditorModalProps) {
  const assignment = slot?.assignment ?? null;
  const initialColor: CourseColorKey = COURSE_COLOR_KEYS.includes(assignment?.color as CourseColorKey)
    ? (assignment?.color as CourseColorKey)
    : "primary";

  const [courseName, setCourseName] = useState(assignment?.courseName ?? "");
  const [room, setRoom] = useState(assignment?.room ?? "");
  const [teacher, setTeacher] = useState(assignment?.teacher ?? "");
  const [selectedColor, setSelectedColor] = useState<CourseColorKey>(initialColor);
  const [confirmTarget, setConfirmTarget] = useState<"slot" | "course" | null>(null);

  if (!slot) return null;

  const isDisabled = !courseName.trim() || Boolean(isSubmitting);

  const handleSave = () => {
    const trimmedName = courseName.trim();
    if (!trimmedName || isSubmitting) return;
    onSaveCourseAndAssign({
      courseId: assignment?.courseId,
      name: trimmedName,
      room: room.trim() || null,
      teacher: teacher.trim() || null,
      color: selectedColor,
    });
  };

  return (
    <Sheet
      visible={visible}
      title={assignment ? `${slot.periodIndex}. Dersi Düzenle` : `${slot.periodIndex}. Derse Ekle`}
      onClose={onClose}
    >
      <Text style={styles.timeMeta}>
        Saat aralığı: {slot.startTime} - {slot.endTime}
      </Text>

      {courses.length > 0 ? (
        <View style={styles.fieldGroup}>
          <Text style={styles.sectionLabel}>Kayıtlı Derslerin</Text>
          <View style={styles.chipsWrap}>
            {courses.map(course => {
              const isAssigned = assignment?.courseId === course.id;
              return (
                <Pressable
                  key={course.id}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isAssigned }}
                  accessibilityLabel={`${course.name} dersini bu saate ata`}
                  onPress={() => onAssignExistingCourse(course.id)}
                  style={[styles.templateChip, isAssigned && styles.templateChipActive]}
                >
                  <View style={[styles.chipDot, { backgroundColor: resolveCourseColor(course.color) }]} />
                  <Text style={[styles.templateChipText, isAssigned && styles.templateChipTextActive]}>
                    {course.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={styles.sectionLabel}>Hızlı Ders Şablonları</Text>
        <View style={styles.chipsWrap}>
          {QUICK_TEMPLATES.map(tpl => {
            const isSelected = courseName === tpl.name;
            return (
              <Pressable
                key={tpl.name}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${tpl.name} şablonunu doldur`}
                onPress={() => {
                  setCourseName(tpl.name);
                  setRoom(tpl.room);
                  setTeacher(tpl.teacher);
                }}
                style={[styles.templateChip, isSelected && styles.templateChipActive]}
              >
                <Text style={[styles.templateChipText, isSelected && styles.templateChipTextActive]}>{tpl.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Ders Adı *</Text>
        <TextInput
          value={courseName}
          onChangeText={setCourseName}
          placeholder="Örn: Matematik, Fizik, Algoritmalar..."
          placeholderTextColor={mobileTheme.colors.textMuted}
          style={styles.input}
        />
      </View>

      <View style={styles.rowInputs}>
        <View style={[styles.fieldGroup, styles.halfField]}>
          <Text style={styles.label}>Derslik / Sınıf</Text>
          <TextInput
            value={room}
            onChangeText={setRoom}
            placeholder="Örn: 10-A / Amfi 2"
            placeholderTextColor={mobileTheme.colors.textMuted}
            style={styles.input}
          />
        </View>

        <View style={[styles.fieldGroup, styles.halfField]}>
          <Text style={styles.label}>Öğretmen / Eğitmen</Text>
          <TextInput
            value={teacher}
            onChangeText={setTeacher}
            placeholder="Örn: Ahmet Hoca"
            placeholderTextColor={mobileTheme.colors.textMuted}
            style={styles.input}
          />
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Ders Vurgu Rengi</Text>
        <View style={styles.colorRow}>
          {COURSE_COLOR_KEYS.map(colorKey => {
            const active = selectedColor === colorKey;
            return (
              <Pressable
                key={colorKey}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={COURSE_COLOR_LABELS[colorKey]}
                onPress={() => setSelectedColor(colorKey)}
                style={[
                  styles.colorCircle,
                  { backgroundColor: resolveCourseColor(colorKey) },
                  active && styles.colorCircleActive,
                ]}
              >
                {active && (
                  <Ionicons
                    name="checkmark"
                    size={18}
                    color={colorKey === "accent" ? mobileTheme.colors.onAccent : mobileTheme.colors.onPrimary}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.actionsCol}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isDisabled }}
          accessibilityLabel="Dersi kaydet"
          onPress={handleSave}
          disabled={isDisabled}
          style={[styles.saveBtn, isDisabled && styles.saveBtnDisabled]}
        >
          <Ionicons name="checkmark-circle-outline" size={18} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.saveBtnText}>
            {isSubmitting ? "Kaydediliyor…" : assignment ? "Değişiklikleri Kaydet" : "Dersi Programa Ekle"}
          </Text>
        </Pressable>

        {assignment ? (
          confirmTarget ? (
            <View style={styles.secondaryActionsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Silme işlemini onayla"
                onPress={() =>
                  confirmTarget === "slot" ? onRemoveFromSlot(assignment.id) : onDeleteCourse(assignment.courseId)
                }
                style={styles.deleteBtn}
              >
                <Ionicons name="warning-outline" size={16} color={mobileTheme.colors.danger} />
                <Text style={styles.deleteBtnText}>
                  {confirmTarget === "slot" ? "Saatten Kaldırmayı Onayla" : "Tüm Haftadan Silmeyi Onayla"}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Vazgeç"
                onPress={() => setConfirmTarget(null)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelBtnText}>Vazgeç</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.secondaryActionsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Bu saatten kaldır"
                onPress={() => setConfirmTarget("slot")}
                style={styles.deleteBtn}
              >
                <Ionicons name="remove-circle-outline" size={16} color={mobileTheme.colors.danger} />
                <Text style={styles.deleteBtnText}>Bu Saatten Kaldır</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Dersi tamamen sil"
                onPress={() => setConfirmTarget("course")}
                style={styles.deleteBtn}
              >
                <Ionicons name="trash-outline" size={16} color={mobileTheme.colors.danger} />
                <Text style={styles.deleteBtnText}>Dersi Sil</Text>
              </Pressable>
            </View>
          )
        ) : null}
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  timeMeta: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  sectionLabel: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textMuted },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  templateChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  templateChipActive: { backgroundColor: mobileTheme.colors.primarySoft, borderColor: mobileTheme.colors.primary },
  chipDot: { width: 8, height: 8, borderRadius: 4 },
  templateChipText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textSecondary },
  templateChipTextActive: { color: mobileTheme.colors.primary },
  fieldGroup: { gap: 6 },
  halfField: { flex: 1 },
  rowInputs: { flexDirection: "row", gap: 10 },
  label: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.text },
  input: {
    minHeight: mobileTheme.touchTarget.min,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  colorRow: { flexDirection: "row", gap: 12, paddingVertical: 4 },
  colorCircle: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  colorCircleActive: { borderWidth: 3, borderColor: mobileTheme.colors.text },
  actionsCol: { gap: 10, marginTop: 6 },
  saveBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primary,
  },
  saveBtnDisabled: { opacity: 0.45 },
  saveBtnText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary },
  secondaryActionsRow: { flexDirection: "row", gap: 8 },
  deleteBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.dangerSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.danger,
  },
  deleteBtnText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.danger },
  cancelBtn: {
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  cancelBtnText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.text },
}));
