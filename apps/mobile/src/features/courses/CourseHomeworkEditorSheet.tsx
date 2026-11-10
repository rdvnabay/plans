import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { addDaysToKey, fromDateKey, toDateKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { Sheet } from "@/components/ui/Sheet";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import type { CourseHomework } from "./courseHomeworkPreferences";

export type CourseOption = {
  id: string;
  name: string;
};

type HomeworkEditorSheetProps = {
  visible: boolean;
  courses: readonly CourseOption[];
  editingHomework?: CourseHomework | null;
  onClose: () => void;
  onSave: (homework: CourseHomework) => void;
};

function shiftMonth(dateKey: string, offset: number): string {
  const date = fromDateKey(dateKey);
  date.setMonth(date.getMonth() + offset);
  return toDateKey(date);
}

export function CourseHomeworkEditorSheet({
  visible,
  courses,
  editingHomework,
  onClose,
  onSave,
}: HomeworkEditorSheetProps) {
  const now = useNow();
  const todayKey = toDateKey(now);

  const [courseName, setCourseName] = useState(editingHomework?.courseName ?? courses[0]?.name ?? "");
  const [courseId, setCourseId] = useState(editingHomework?.courseId ?? courses[0]?.id);
  const [title, setTitle] = useState(editingHomework?.title ?? "");
  const [dueDateKey, setDueDateKey] = useState(editingHomework?.dueDateKey ?? addDaysToKey(todayKey, 3));
  const [dueTime, setDueTime] = useState(editingHomework?.dueTime ?? "23:59");
  const [description, setDescription] = useState(editingHomework?.description ?? "");

  const handleSelectCourse = (c: CourseOption) => {
    setCourseName(c.name);
    setCourseId(c.id);
  };

  const handleSave = () => {
    if (!title.trim() || !courseName.trim()) return;
    onSave({
      id: editingHomework?.id ?? `hw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      courseId,
      courseName: courseName.trim(),
      title: title.trim(),
      dueDateKey,
      dueTime: dueTime.trim() || undefined,
      description: description.trim() || undefined,
      completed: editingHomework?.completed ?? false,
      completedAt: editingHomework?.completedAt,
    });
    onClose();
  };

  return (
    <Sheet visible={visible} title={editingHomework ? "Ödevi Düzenle" : "Yeni Ödev Ekle"} onClose={onClose}>
      <View style={styles.formContainer}>
        {courses.length > 0 ? (
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Ders Seç</Text>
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
            placeholder="Örn: Fizik, Tarih"
            placeholderTextColor={mobileTheme.colors.textMuted}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Ödev Başlığı *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Örn: 2. Ünite Değerlendirme Soruları"
            placeholderTextColor={mobileTheme.colors.textMuted}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Teslim Tarihi</Text>
          <Text style={styles.dateDisplay}>
            {fromDateKey(dueDateKey).toLocaleDateString("tr-TR", {
              day: "numeric",
              month: "long",
              weekday: "long",
            })}
          </Text>
          <View style={styles.stepperRow}>
            <InlineStepper
              label="Ay"
              display={fromDateKey(dueDateKey).toLocaleDateString("tr-TR", { month: "short" })}
              onDecrease={() => setDueDateKey(prev => shiftMonth(prev, -1))}
              onIncrease={() => setDueDateKey(prev => shiftMonth(prev, 1))}
            />
            <InlineStepper
              label="Gün"
              display={String(fromDateKey(dueDateKey).getDate())}
              onDecrease={() => setDueDateKey(prev => addDaysToKey(prev, -1))}
              onIncrease={() => setDueDateKey(prev => addDaysToKey(prev, 1))}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Teslim Saati</Text>
          <TextInput
            style={styles.input}
            value={dueTime}
            onChangeText={setDueTime}
            placeholder="23:59"
            placeholderTextColor={mobileTheme.colors.textMuted}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Açıklama / Detaylar</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Örn: Sayfa 84-90 arası çözülecek, ödev defterine yazılacak."
            placeholderTextColor={mobileTheme.colors.textMuted}
            multiline
          />
        </View>

        <Button
          label={editingHomework ? "Güncelle" : "Ödevi Kaydet"}
          variant="primary"
          onPress={handleSave}
          disabled={!title.trim() || !courseName.trim()}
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
}));
