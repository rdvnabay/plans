import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CourseDto, CourseSlotDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveCourseColor } from "./api";

type CourseManagementTabProps = {
  courses: readonly CourseDto[];
  slots: readonly CourseSlotDto[];
  onAddCourse: () => void;
  onEditCourse: (course: CourseDto) => void;
  onDeleteCourse: (course: CourseDto) => void;
};

export function CourseManagementTab({
  courses,
  slots,
  onAddCourse,
  onEditCourse,
  onDeleteCourse,
}: CourseManagementTabProps) {
  // Ders başına haftalık slot saatleri hesabı
  const courseWeeklyHoursMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const slot of slots) {
      if (slot.courseId) {
        map.set(slot.courseId, (map.get(slot.courseId) ?? 0) + 1);
      }
    }
    return map;
  }, [slots]);

  const totalWeeklyHours = useMemo(() => {
    let total = 0;
    for (const count of courseWeeklyHoursMap.values()) {
      total += count;
    }
    return total;
  }, [courseWeeklyHoursMap]);

  return (
    <View style={styles.container}>
      {/* 1. Üst Özet Bilgi Kartı */}
      <Card style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{courses.length}</Text>
            <Text style={styles.summaryLabel}>Kayıtlı Ders</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{totalWeeklyHours}</Text>
            <Text style={styles.summaryLabel}>Haftalık Ders Saati</Text>
          </View>
        </View>
      </Card>

      {/* 2. Ders Listesi */}
      <View style={styles.listSection}>
        <SectionHeader title="Tüm Dersler" actionLabel="+ Yeni Ders Ekle" onAction={onAddCourse} />

        {courses.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyContent}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="book-outline" size={32} color={mobileTheme.colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Henüz ders tanımlamadın</Text>
              <Text style={styles.emptyDescription}>
                Derslerini ekleyerek haftalık ders programını oluşturabilir, ödev ve sınavlarını kolayca takip
                edebilirsin.
              </Text>
              <Button label="İlk Dersini Ekle" variant="primary" onPress={onAddCourse} />
            </View>
          </Card>
        ) : (
          <View style={styles.coursesList}>
            {courses.map(course => {
              const weeklyHours = courseWeeklyHoursMap.get(course.id) ?? 0;
              const accentColor = resolveCourseColor(course.color);

              return (
                <View key={course.id} style={styles.courseCard}>
                  {/* Renk şeridi */}
                  <View style={[styles.courseColorStrip, { backgroundColor: accentColor }]} />

                  {/* Ders Bilgileri */}
                  <View style={styles.courseDetails}>
                    <View style={styles.courseHeaderRow}>
                      <Text style={styles.courseTitle} numberOfLines={1}>
                        {course.name}
                      </Text>
                    </View>

                    {/* Ek Bilgiler: Öğretmen & Derslik */}
                    <View style={styles.metaRow}>
                      {course.teacher ? (
                        <View style={styles.metaBadge}>
                          <Ionicons name="person-outline" size={13} color={mobileTheme.colors.textSecondary} />
                          <Text style={styles.metaText} numberOfLines={1}>
                            {course.teacher}
                          </Text>
                        </View>
                      ) : null}

                      {course.room ? (
                        <View style={styles.metaBadge}>
                          <Ionicons name="location-outline" size={13} color={mobileTheme.colors.textSecondary} />
                          <Text style={styles.metaText} numberOfLines={1}>
                            {course.room}
                          </Text>
                        </View>
                      ) : null}

                      <View
                        style={[styles.metaBadge, weeklyHours > 0 ? styles.metaBadgeSuccess : styles.metaBadgeNeutral]}
                      >
                        <Ionicons
                          name="time-outline"
                          size={13}
                          color={weeklyHours > 0 ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                        />
                        <Text
                          style={[styles.metaText, weeklyHours > 0 ? styles.metaTextSuccess : styles.metaTextNeutral]}
                          numberOfLines={1}
                        >
                          {weeklyHours > 0 ? `${weeklyHours} saat/hafta` : "Programa eklenmedi"}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Aksiyon Butonları: Düzenle & Sil */}
                  <View style={styles.actionsRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${course.name} dersini düzenle`}
                      onPress={() => onEditCourse(course)}
                      style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
                    >
                      <Ionicons name="pencil-outline" size={18} color={mobileTheme.colors.textSecondary} />
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${course.name} dersini sil`}
                      onPress={() => onDeleteCourse(course)}
                      style={({ pressed }) => [
                        styles.actionButton,
                        styles.deleteButton,
                        pressed && styles.actionButtonPressed,
                      ]}
                    >
                      <Ionicons name="trash-outline" size={18} color={mobileTheme.colors.danger} />
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 16,
  },
  summaryCard: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  summaryItem: {
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  summaryNumber: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  summaryLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "600",
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: mobileTheme.colors.border,
  },
  listSection: {
    gap: 12,
  },
  coursesList: {
    gap: 10,
  },
  courseCard: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
    alignItems: "center",
  },
  courseColorStrip: {
    width: 6,
    alignSelf: "stretch",
  },
  courseDetails: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 6,
  },
  courseHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  courseTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    alignItems: "center",
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  metaBadgeSuccess: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  metaBadgeNeutral: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  metaText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  metaTextSuccess: {
    color: mobileTheme.colors.success,
    fontWeight: "600",
  },
  metaTextNeutral: {
    color: mobileTheme.colors.textMuted,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 8,
    gap: 4,
  },
  actionButton: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
  },
  deleteButton: {
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  actionButtonPressed: {
    opacity: 0.6,
  },
  emptyCard: {
    padding: 24,
  },
  emptyContent: {
    alignItems: "center",
    gap: 12,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  emptyDescription: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 4,
  },
}));
