import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CourseDto } from "@personalhub/api-client";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveCourseColor } from "./api";

interface CourseQuickFillBarProps {
  courses: readonly CourseDto[];
  selectedCourseId: string | null;
  onSelectCourse: (courseId: string | null) => void;
  onOpenDayTools: () => void;
}

/**
 * Hızlı yerleştirme: bir ders seçilince saatlere dokunmak dersi panel açmadan atar.
 * Gün kopyalama ve temizleme eylemleri de buradan açılır.
 */
export function CourseQuickFillBar({
  courses,
  selectedCourseId,
  onSelectCourse,
  onOpenDayTools,
}: CourseQuickFillBarProps) {
  const selectedCourse = courses.find(course => course.id === selectedCourseId) ?? null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Hızlı yerleştir</Text>
          <Text style={styles.subtitle}>
            {courses.length === 0
              ? "Ders ekleyince burada tek dokunuşla saatlere yerleştirebilirsin."
              : "Bir ders seç, sonra saatlere dokun."}
          </Text>
        </View>
        <IconButton icon="copy-outline" label="Gün işlemleri: kopyala veya temizle" onPress={onOpenDayTools} />
      </View>

      {courses.length > 0 ? (
        <View style={styles.chips}>
          {courses.map(course => {
            const selected = course.id === selectedCourseId;
            return (
              <Pressable
                key={course.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={selected ? `${course.name} seçili, seçimi kaldır` : `${course.name} dersini seç`}
                hitSlop={{ top: 4, bottom: 4 }}
                onPress={() => onSelectCourse(selected ? null : course.id)}
                style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
              >
                <View style={[styles.dot, { backgroundColor: resolveCourseColor(course.color) }]} />
                <Text textBreakStrategy="simple" style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {course.name}
                </Text>
                {selected ? <Ionicons name="checkmark" size={16} color={mobileTheme.colors.primaryDeep} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {selectedCourse ? (
        <View style={styles.banner} accessibilityLiveRegion="polite">
          <Ionicons name="brush-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.bannerText}>
            {selectedCourse.name} seçili. Saatlere dokunarak yerleştir; aynı derse tekrar dokunmak kaldırır.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hızlı yerleştirmeyi bitir"
            onPress={() => onSelectCourse(null)}
            hitSlop={8}
            style={({ pressed }) => [styles.doneButton, pressed && styles.pressed]}
          >
            <Text style={styles.doneText}>Bitti</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 10 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerText: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  chipSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  dot: { width: 10, height: 10, borderRadius: 5 },
  chipText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, flexShrink: 0 },
  chipTextSelected: { color: mobileTheme.colors.primaryDeep },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  bannerText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.text },
  doneButton: {
    minHeight: 36,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  doneText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.onPrimary },
  pressed: { opacity: 0.7 },
}));
