import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { CourseDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import { COURSE_COLOR_KEYS, COURSE_COLOR_LABELS, resolveCourseColor, type CourseColorKey } from "./api";

type CourseCreateSheetProps = {
  visible: boolean;
  editingCourse?: CourseDto | null;
  onClose: () => void;
  onSave: (course: { id?: string; name: string; teacher?: string; room?: string; color: CourseColorKey }) => void;
};

type CourseFormContentProps = {
  editingCourse?: CourseDto | null;
  onClose: () => void;
  onSave: (course: { id?: string; name: string; teacher?: string; room?: string; color: CourseColorKey }) => void;
};

function CourseFormContent({ editingCourse, onClose, onSave }: CourseFormContentProps) {
  const [name, setName] = useState(editingCourse?.name ?? "");
  const [teacher, setTeacher] = useState(editingCourse?.teacher ?? "");
  const [room, setRoom] = useState(editingCourse?.room ?? "");
  const [color, setColor] = useState<CourseColorKey>((editingCourse?.color as CourseColorKey) || "primary");

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      id: editingCourse?.id,
      name: name.trim(),
      teacher: teacher.trim() || undefined,
      room: room.trim() || undefined,
      color,
    });
    onClose();
  };

  const isEditing = Boolean(editingCourse);

  return (
    <View style={styles.container}>
      <View style={styles.field}>
        <Text style={styles.label}>Ders Adı *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Örn: Matematik, Algoritma"
          placeholderTextColor={mobileTheme.colors.textMuted}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Öğretmen / Öğretim Üyesi</Text>
        <TextInput
          style={styles.input}
          value={teacher}
          onChangeText={setTeacher}
          placeholder="Örn: Prof. Dr. Ayşe Yılmaz"
          placeholderTextColor={mobileTheme.colors.textMuted}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Derslik / Salon</Text>
        <TextInput
          style={styles.input}
          value={room}
          onChangeText={setRoom}
          placeholder="Örn: Amfi 1, Lab 3"
          placeholderTextColor={mobileTheme.colors.textMuted}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Renk Etiketi</Text>
        <View style={styles.colorRow}>
          {COURSE_COLOR_KEYS.map(c => {
            const bg = resolveCourseColor(c);
            const selected = color === c;
            return (
              <Pressable
                key={c}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={COURSE_COLOR_LABELS[c]}
                onPress={() => setColor(c)}
                style={[styles.colorDot, { backgroundColor: bg }, selected && styles.colorDotSelected]}
              />
            );
          })}
        </View>
      </View>

      <Button
        label={isEditing ? "Değişiklikleri Kaydet" : "Dersi Kaydet"}
        variant="primary"
        onPress={handleSave}
        disabled={!name.trim()}
      />
    </View>
  );
}

export function CourseCreateSheet({ visible, editingCourse, onClose, onSave }: CourseCreateSheetProps) {
  const isEditing = Boolean(editingCourse);

  return (
    <Sheet visible={visible} title={isEditing ? "Dersi Düzenle" : "Yeni Ders Tanımla"} onClose={onClose}>
      {visible ? (
        <CourseFormContent
          key={editingCourse?.id ?? "new"}
          editingCourse={editingCourse}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 16,
    paddingBottom: 20,
  },
  field: {
    gap: 6,
  },
  label: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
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
  colorRow: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 4,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: mobileTheme.colors.text,
  },
}));
