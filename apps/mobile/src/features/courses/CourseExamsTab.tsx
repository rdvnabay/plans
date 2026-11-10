import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { daysBetweenKeys, fromDateKey, toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import type { CourseExamDate } from "./courseExamPreferences";

type ExamsTabProps = {
  examDates: readonly CourseExamDate[];
  onAddExam: () => void;
  onEditExam: (exam: CourseExamDate) => void;
  onDeleteExam: (id: string) => void;
  onFocusExam?: (exam: CourseExamDate) => void;
};

const EXAM_TYPE_LABELS: Record<CourseExamDate["examType"], string> = {
  vize: "Vize Sınavı",
  final: "Final Sınavı",
  yazili1: "1. Yazılı",
  yazili2: "2. Yazılı",
  quiz: "Quiz / Kısa Sınav",
  sozlu: "Sözlü Değerlendirme",
  other: "Sınav",
};

export function CourseExamsTab({ examDates, onAddExam, onEditExam, onDeleteExam, onFocusExam }: ExamsTabProps) {
  const now = useNow();
  const todayKey = toDateKey(now);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const sortedExams = [...examDates].sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  if (sortedExams.length === 0) {
    return (
      <EmptyState
        icon="alarm-outline"
        title="Henüz sınav tarihi eklenmedi"
        message="Vize, final veya yazılı sınav tarihlerini ekleyerek geri sayımı başlatabilir ve çalışma planı yapabilirsin."
        actionLabel="Sınav Tarihi Ekle"
        onAction={onAddExam}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerTextGroup}>
          <Text style={styles.sectionTitle}>Sınav Takvimi</Text>
          <Text style={styles.sectionSubtitle}>{sortedExams.length} sınav planlandı</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yeni sınav ekle"
          onPress={onAddExam}
          style={styles.addMiniBtn}
        >
          <Ionicons name="add" size={16} color={mobileTheme.colors.primary} />
          <Text style={styles.addMiniText}>Sınav Ekle</Text>
        </Pressable>
      </View>

      <View style={styles.examList}>
        {sortedExams.map(exam => {
          const daysLeft = daysBetweenKeys(todayKey, exam.dateKey);
          const isPast = daysLeft < 0;
          const isToday = daysLeft === 0;
          const isUrgent = !isPast && daysLeft <= 3;
          const isConfirming = deleteConfirmId === exam.id;

          const dateObj = fromDateKey(exam.dateKey);
          const formattedDate = dateObj.toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            weekday: "short",
          });

          return (
            <Card key={exam.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.badgeRow}>
                  <View style={[styles.typeBadge, isUrgent && styles.urgentBadge, isPast && styles.pastBadge]}>
                    <Text style={[styles.typeText, isUrgent && styles.urgentText, isPast && styles.pastText]}>
                      {EXAM_TYPE_LABELS[exam.examType] ?? "Sınav"}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.countdownBadge,
                      isUrgent && styles.countdownUrgentBadge,
                      isPast && styles.countdownPastBadge,
                    ]}
                  >
                    <Ionicons
                      name={isToday ? "flame" : "hourglass-outline"}
                      size={12}
                      color={
                        isPast
                          ? mobileTheme.colors.textMuted
                          : isUrgent || isToday
                            ? mobileTheme.colors.danger
                            : mobileTheme.colors.primary
                      }
                    />
                    <Text
                      style={[
                        styles.countdownText,
                        isUrgent && styles.countdownUrgentText,
                        isPast && styles.countdownPastText,
                      ]}
                    >
                      {isToday ? "Bugün!" : isPast ? `${Math.abs(daysLeft)} gün önceydi` : `${daysLeft} gün kaldı`}
                    </Text>
                  </View>
                </View>

                {/* Eylem butonları */}
                <View style={styles.actionButtons}>
                  <Pressable
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Sınavı düzenle"
                    onPress={() => onEditExam(exam)}
                    style={styles.iconBtn}
                  >
                    <Ionicons name="create-outline" size={16} color={mobileTheme.colors.textMuted} />
                  </Pressable>
                  <Pressable
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Sınavı sil"
                    onPress={() => setDeleteConfirmId(isConfirming ? null : exam.id)}
                    style={styles.iconBtn}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={isConfirming ? mobileTheme.colors.danger : mobileTheme.colors.textMuted}
                    />
                  </Pressable>
                </View>
              </View>

              {isConfirming ? (
                <View style={styles.confirmBox}>
                  <Text style={styles.confirmText}>Bu sınav tarihini silmek istiyor musun?</Text>
                  <View style={styles.confirmRow}>
                    <Pressable style={[styles.confirmBtn, styles.cancelBtn]} onPress={() => setDeleteConfirmId(null)}>
                      <Text style={styles.cancelText}>Vazgeç</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.confirmBtn, styles.deleteBtn]}
                      onPress={() => {
                        onDeleteExam(exam.id);
                        setDeleteConfirmId(null);
                      }}
                    >
                      <Text style={styles.deleteText}>Sil</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <>
                  <Text style={styles.courseName}>{exam.courseName}</Text>

                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={14} color={mobileTheme.colors.textMuted} />
                      <Text style={styles.metaText}>{formattedDate}</Text>
                    </View>
                    {exam.time ? (
                      <View style={styles.metaItem}>
                        <Ionicons name="time-outline" size={14} color={mobileTheme.colors.textMuted} />
                        <Text style={styles.metaText}>{exam.time}</Text>
                      </View>
                    ) : null}
                    {exam.classroom ? (
                      <View style={styles.metaItem}>
                        <Ionicons name="location-outline" size={14} color={mobileTheme.colors.textMuted} />
                        <Text style={styles.metaText}>{exam.classroom}</Text>
                      </View>
                    ) : null}
                  </View>

                  {exam.note ? <Text style={styles.noteText}>{exam.note}</Text> : null}

                  {onFocusExam && !isPast ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${exam.courseName} için odaklanma oturumu başlat`}
                      onPress={() => onFocusExam(exam)}
                      style={styles.studyBtn}
                    >
                      <Ionicons name="timer-outline" size={15} color={mobileTheme.colors.primary} />
                      <Text style={styles.studyBtnText}>Sınava Çalış (Odaklan)</Text>
                    </Pressable>
                  ) : null}
                </>
              )}
            </Card>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTextGroup: {
    gap: 2,
  },
  sectionTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  sectionSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  addMiniBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  addMiniText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  examList: {
    gap: 12,
  },
  card: {
    padding: 16,
    gap: 10,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  urgentBadge: {
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  pastBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  typeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  urgentText: {
    color: mobileTheme.colors.danger,
  },
  pastText: {
    color: mobileTheme.colors.textMuted,
  },
  countdownBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  countdownUrgentBadge: {
    borderColor: mobileTheme.colors.danger,
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  countdownPastBadge: {
    opacity: 0.7,
  },
  countdownText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  countdownUrgentText: {
    color: mobileTheme.colors.danger,
  },
  countdownPastText: {
    color: mobileTheme.colors.textMuted,
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconBtn: {
    padding: 6,
  },
  courseName: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  noteText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontStyle: "italic",
    paddingLeft: 4,
    borderLeftWidth: 2,
    borderLeftColor: mobileTheme.colors.border,
  },
  studyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    marginTop: 4,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  studyBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.primary,
  },
  confirmBox: {
    padding: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    gap: 10,
  },
  confirmText: {
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  confirmRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  confirmBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
  },
  cancelBtn: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  cancelText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  deleteBtn: {
    backgroundColor: mobileTheme.colors.danger,
  },
  deleteText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },
}));
