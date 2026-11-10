import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { addDaysToKey, fromDateKey, toDateKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { Sheet } from "@/components/ui/Sheet";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import type { CourseExamDate } from "./courseExamPreferences";

export type CourseOption = {
  id: string;
  name: string;
};

type ExamEditorSheetProps = {
  visible: boolean;
  courses: readonly CourseOption[];
  editingExam?: CourseExamDate | null;
  onClose: () => void;
  onSave: (exam: CourseExamDate) => void;
};

const EXAM_TYPE_OPTIONS = [
  { value: "vize", label: "Vize" },
  { value: "final", label: "Final" },
  { value: "yazili1", label: "1. Yazılı" },
  { value: "yazili2", label: "2. Yazılı" },
  { value: "quiz", label: "Quiz / Kısa Sınav" },
  { value: "sozlu", label: "Sözlü" },
  { value: "other", label: "Diğer" },
] as const;

function shiftMonth(dateKey: string, offset: number): string {
  const date = fromDateKey(dateKey);
  date.setMonth(date.getMonth() + offset);
  return toDateKey(date);
}

export function CourseExamEditorSheet({ visible, courses, editingExam, onClose, onSave }: ExamEditorSheetProps) {
  const now = useNow();
  const todayKey = toDateKey(now);

  const [courseName, setCourseName] = useState(editingExam?.courseName ?? courses[0]?.name ?? "");
  const [courseId, setCourseId] = useState(editingExam?.courseId ?? courses[0]?.id);
  const [examType, setExamType] = useState<CourseExamDate["examType"]>(editingExam?.examType ?? "vize");
  const [dateKey, setDateKey] = useState(editingExam?.dateKey ?? addDaysToKey(todayKey, 7));
  const [time, setTime] = useState(editingExam?.time ?? "10:00");
  const [classroom, setClassroom] = useState(editingExam?.classroom ?? "");
  const [note, setNote] = useState(editingExam?.note ?? "");

  const handleSelectCourse = (c: CourseOption) => {
    setCourseName(c.name);
    setCourseId(c.id);
  };

  const handleSave = () => {
    if (!courseName.trim()) return;
    onSave({
      id: editingExam?.id ?? `exam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      courseId,
      courseName: courseName.trim(),
      examType,
      dateKey,
      time: time.trim() || undefined,
      classroom: classroom.trim() || undefined,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      title={editingExam ? "Sınav Tarihini Düzenle" : "Yeni Sınav Tarihi Ekle"}
      onClose={onClose}
    >
      <View style={styles.formContainer}>
        {courses.length > 0 ? (
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Ders Seç veya Yaz</Text>
            <View style={styles.chipRow}>
              {courses.map(c => (
                <Chip
                  key={c.id}
                  label={c.name}
                  selected={courseName === c.name}
                  onPress={() => handleSelectCourse(c)}
                />
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Ders Adı</Text>
          <TextInput
            style={styles.input}
            value={courseName}
            onChangeText={setCourseName}
            placeholder="Örn: Matematik, Fizik 101"
            placeholderTextColor={mobileTheme.colors.textMuted}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Sınav Türü</Text>
          <View style={styles.chipRow}>
            {EXAM_TYPE_OPTIONS.map(opt => (
              <Chip
                key={opt.value}
                label={opt.label}
                selected={examType === opt.value}
                onPress={() => setExamType(opt.value)}
              />
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Sınav Tarihi</Text>
          <Text style={styles.dateDisplay}>
            {fromDateKey(dateKey).toLocaleDateString("tr-TR", {
              day: "numeric",
              month: "long",
              weekday: "long",
            })}
          </Text>
          <View style={styles.stepperRow}>
            <InlineStepper
              label="Ay"
              display={fromDateKey(dateKey).toLocaleDateString("tr-TR", { month: "short" })}
              onDecrease={() => setDateKey(prev => shiftMonth(prev, -1))}
              onIncrease={() => setDateKey(prev => shiftMonth(prev, 1))}
            />
            <InlineStepper
              label="Gün"
              display={String(fromDateKey(dateKey).getDate())}
              onDecrease={() => setDateKey(prev => addDaysToKey(prev, -1))}
              onIncrease={() => setDateKey(prev => addDaysToKey(prev, 1))}
            />
          </View>
        </View>

        <View style={styles.inlineFieldsRow}>
          <View style={styles.flexField}>
            <Text style={styles.fieldLabel}>Saat</Text>
            <TextInput
              style={styles.input}
              value={time}
              onChangeText={setTime}
              placeholder="10:00"
              placeholderTextColor={mobileTheme.colors.textMuted}
            />
          </View>
          <View style={styles.flexField}>
            <Text style={styles.fieldLabel}>Derslik / Salon</Text>
            <TextInput
              style={styles.input}
              value={classroom}
              onChangeText={setClassroom}
              placeholder="D-204"
              placeholderTextColor={mobileTheme.colors.textMuted}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Not / Konu Aralığı</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={note}
            onChangeText={setNote}
            placeholder="Örn: 1-4. üniteler dahil, hesap makinesi serbest"
            placeholderTextColor={mobileTheme.colors.textMuted}
            multiline
          />
        </View>

        <Button
          label={editingExam ? "Güncelle" : "Sınavı Kaydet"}
          variant="primary"
          onPress={handleSave}
          disabled={!courseName.trim()}
        />
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  formContainer: {
    gap: 16,
    paddingBottom: 24,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  input: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  textArea: {
    minHeight: 64,
    textAlignVertical: "top",
  },
  dateDisplay: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.primary,
    textTransform: "capitalize",
    marginBottom: 4,
  },
  stepperRow: {
    flexDirection: "row",
    gap: 8,
  },
  inlineFieldsRow: {
    flexDirection: "row",
    gap: 12,
  },
  flexField: {
    flex: 1,
    gap: 6,
  },
}));
