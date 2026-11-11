import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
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

type ExamEditorFormProps = {
  courses: readonly CourseOption[];
  editingExam?: CourseExamDate | null;
  onClose: () => void;
  onSave: (exam: CourseExamDate) => void;
};

function ExamEditorForm({ courses, editingExam, onClose, onSave }: ExamEditorFormProps) {
  const now = useNow();
  const todayKey = toDateKey(now);

  const [courseName, setCourseName] = useState(editingExam?.courseName ?? courses[0]?.name ?? "");
  const [courseId, setCourseId] = useState(editingExam?.courseId ?? courses[0]?.id);
  const [examType, setExamType] = useState<CourseExamDate["examType"]>(editingExam?.examType ?? "vize");
  const [dateKey, setDateKey] = useState(editingExam?.dateKey ?? addDaysToKey(todayKey, 7));
  const [time, setTime] = useState(editingExam?.time ?? "10:00");
  const [classroom, setClassroom] = useState(editingExam?.classroom ?? "");
  const [note, setNote] = useState(editingExam?.note ?? "");
  const [score, setScore] = useState<string>(editingExam?.score !== undefined ? String(editingExam.score) : "");
  const [maxScore, setMaxScore] = useState<string>(
    editingExam?.maxScore !== undefined ? String(editingExam.maxScore) : "100"
  );
  const [isCompleted, setIsCompleted] = useState<boolean>(editingExam?.isCompleted ?? editingExam?.score !== undefined);
  const [feedback, setFeedback] = useState<string>(editingExam?.feedback ?? "");

  const handleSelectCourse = (c: CourseOption) => {
    setCourseName(c.name);
    setCourseId(c.id);
  };

  const handleSave = () => {
    if (!courseName.trim()) return;
    const parsedScore = score.trim() !== "" ? Number(score.replace(",", ".")) : undefined;
    const parsedMaxScore = maxScore.trim() !== "" ? Number(maxScore.replace(",", ".")) : 100;
    const finalScore = parsedScore !== undefined && Number.isFinite(parsedScore) ? parsedScore : undefined;
    const finalMaxScore = Number.isFinite(parsedMaxScore) && parsedMaxScore > 0 ? parsedMaxScore : 100;

    onSave({
      id: editingExam?.id ?? `exam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      courseId,
      courseName: courseName.trim(),
      examType,
      dateKey,
      time: time.trim() || undefined,
      classroom: classroom.trim() || undefined,
      note: note.trim() || undefined,
      score: finalScore,
      maxScore: finalScore !== undefined ? finalMaxScore : undefined,
      isCompleted: isCompleted || finalScore !== undefined,
      feedback: feedback.trim() || undefined,
    });
    onClose();
  };

  return (
    <View style={styles.formContainer}>
      {courses.length > 0 ? (
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Ders Seç veya Yaz</Text>
          <View style={styles.chipRow}>
            {courses.map(c => (
              <Chip key={c.id} label={c.name} selected={courseName === c.name} onPress={() => handleSelectCourse(c)} />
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

      {/* Sonuç & Not Girişi */}
      <View style={styles.resultBox}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isCompleted }}
          accessibilityLabel="Sınav tamamlandı veya sonuç açıklandı"
          onPress={() => setIsCompleted(prev => !prev)}
          style={styles.resultToggleRow}
        >
          <View style={[styles.toggleCheckbox, isCompleted && styles.toggleCheckboxChecked]}>
            {isCompleted ? <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onPrimary} /> : null}
          </View>
          <View style={styles.toggleTextCol}>
            <Text style={styles.toggleTitle}>Sınav / Değerlendirme Tamamlandı</Text>
            <Text style={styles.toggleSubtitle}>Quiz, sözlü veya sınav sonucunu ve notunu kaydet</Text>
          </View>
        </Pressable>

        {isCompleted ? (
          <View style={styles.scoreFieldsContainer}>
            <View style={styles.inlineFieldsRow}>
              <View style={styles.flexField}>
                <Text style={styles.fieldLabel}>Alınan Puan / Not</Text>
                <TextInput
                  style={styles.input}
                  value={score}
                  onChangeText={setScore}
                  placeholder="Örn: 85"
                  placeholderTextColor={mobileTheme.colors.textMuted}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.flexField}>
                <Text style={styles.fieldLabel}>Maksimum Puan</Text>
                <TextInput
                  style={styles.input}
                  value={maxScore}
                  onChangeText={setMaxScore}
                  placeholder="100"
                  placeholderTextColor={mobileTheme.colors.textMuted}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Öğretmen / Değerlendirme Notu</Text>
              <TextInput
                style={styles.input}
                value={feedback}
                onChangeText={setFeedback}
                placeholder="Örn: Soruların çoğu doğru, işlem hatasına dikkat"
                placeholderTextColor={mobileTheme.colors.textMuted}
              />
            </View>
          </View>
        ) : null}
      </View>

      <Button
        label={editingExam ? "Güncelle" : "Sınavı Kaydet"}
        variant="primary"
        onPress={handleSave}
        disabled={!courseName.trim()}
      />
    </View>
  );
}

export function CourseExamEditorSheet({ visible, courses, editingExam, onClose, onSave }: ExamEditorSheetProps) {
  return (
    <Sheet
      visible={visible}
      title={editingExam ? "Sınav / Değerlendirmeyi Düzenle" : "Yeni Sınav / Değerlendirme Ekle"}
      onClose={onClose}
    >
      {visible ? (
        <ExamEditorForm
          key={editingExam?.id ?? "new"}
          courses={courses}
          editingExam={editingExam}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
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
  resultBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: 12,
    gap: 12,
  },
  resultToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  toggleCheckbox: {
    width: 22,
    height: 22,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
  },
  toggleCheckboxChecked: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  toggleTextCol: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  toggleSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  scoreFieldsContainer: {
    gap: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
}));
