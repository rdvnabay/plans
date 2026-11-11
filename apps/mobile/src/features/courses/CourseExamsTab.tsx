import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { daysBetweenKeys, fromDateKey, toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatRow, StatTile } from "@/components/ui/StatTile";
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

type ExamFilter = "all" | "upcoming" | "results";

const EXAM_TYPE_LABELS: Record<CourseExamDate["examType"], string> = {
  vize: "Vize Sınavı",
  final: "Final Sınavı",
  yazili1: "1. Yazılı",
  yazili2: "2. Yazılı",
  quiz: "Quiz / Kısa Sınav",
  sozlu: "Sözlü Değerlendirme",
  other: "Sınav",
};

function getScoreColor(score: number, maxScore = 100): string {
  const percentage = maxScore > 0 ? (score / maxScore) * 100 : score;
  if (percentage >= 85) return mobileTheme.colors.success;
  if (percentage >= 70) return mobileTheme.colors.primary;
  if (percentage >= 50) return mobileTheme.colors.warning;
  return mobileTheme.colors.danger;
}

export function CourseExamsTab({ examDates, onAddExam, onEditExam, onDeleteExam, onFocusExam }: ExamsTabProps) {
  const now = useNow();
  const todayKey = toDateKey(now);
  const [filter, setFilter] = useState<ExamFilter>("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Sınav sonuçları istatistikleri
  const completedExams = useMemo(() => {
    return examDates.filter(e => e.score !== undefined || e.isCompleted);
  }, [examDates]);

  const stats = useMemo(() => {
    const scoredExams = examDates.filter(e => e.score !== undefined);
    if (scoredExams.length === 0) return null;

    let totalPercentage = 0;
    let highestScore = 0;

    for (const e of scoredExams) {
      const max = e.maxScore && e.maxScore > 0 ? e.maxScore : 100;
      const pct = (e.score! / max) * 100;
      totalPercentage += pct;
      if (e.score! > highestScore) highestScore = e.score!;
    }

    const average = (totalPercentage / scoredExams.length).toFixed(1);

    return {
      average,
      count: scoredExams.length,
      highestScore,
    };
  }, [examDates]);

  // Filtrelenmiş liste
  const filteredExams = useMemo(() => {
    const sorted = [...examDates].sort((a, b) => {
      // Sonuçlar filtresinde son tarihten eskiye sıralayalım, takvimde yakından uzağa
      if (filter === "results") {
        return b.dateKey.localeCompare(a.dateKey);
      }
      return a.dateKey.localeCompare(b.dateKey);
    });

    if (filter === "upcoming") {
      return sorted.filter(e => daysBetweenKeys(todayKey, e.dateKey) >= 0 && e.score === undefined);
    }
    if (filter === "results") {
      return sorted.filter(e => e.score !== undefined || e.isCompleted);
    }
    return sorted;
  }, [examDates, filter, todayKey]);

  if (examDates.length === 0) {
    return (
      <EmptyState
        icon="alarm-outline"
        title="Henüz sınav veya quiz eklenmedi"
        message="Vize, final, yazılı, quiz veya sözlü değerlendirmelerinizi ekleyerek geri sayımı başlatabilir ve notlarınızı takip edebilirsiniz."
        actionLabel="Sınav / Değerlendirme Ekle"
        onAction={onAddExam}
      />
    );
  }

  return (
    <View style={styles.container}>
      {/* Başlık ve Hızlı Ekle Butonu */}
      <View style={styles.headerRow}>
        <View style={styles.headerTextGroup}>
          <Text style={styles.sectionTitle}>Sınavlar, Quizler ve Notlar</Text>
          <Text style={styles.sectionSubtitle}>
            {examDates.length} değerlendirme ({completedExams.length} sonuçlandı)
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yeni sınav veya quiz ekle"
          onPress={onAddExam}
          style={styles.addMiniBtn}
        >
          <Ionicons name="add" size={16} color={mobileTheme.colors.primary} />
          <Text style={styles.addMiniText}>Ekle</Text>
        </Pressable>
      </View>

      {/* Sonuç & Not İstatistikleri Özeti */}
      {stats ? (
        <StatRow>
          <StatTile label="Genel Ortalama" value={`%${stats.average}`} />
          <StatTile label="Not Girilen" value={String(stats.count)} />
          <StatTile label="En Yüksek Not" value={String(stats.highestScore)} />
        </StatRow>
      ) : null}

      {/* Filtreleme Sekmeleri */}
      <View style={styles.filterRow}>
        <Chip label={`Tümü (${examDates.length})`} selected={filter === "all"} onPress={() => setFilter("all")} />
        <Chip label="Yaklaşan Sınavlar" selected={filter === "upcoming"} onPress={() => setFilter("upcoming")} />
        <Chip
          label={`Sonuçlar & Notlar (${completedExams.length})`}
          selected={filter === "results"}
          onPress={() => setFilter("results")}
        />
      </View>

      {/* Filtre Boş Durumu */}
      {filteredExams.length === 0 ? (
        <Card style={styles.emptyFilterCard}>
          <Ionicons
            name={filter === "results" ? "ribbon-outline" : "calendar-outline"}
            size={36}
            color={mobileTheme.colors.textMuted}
          />
          <Text style={styles.emptyFilterTitle}>
            {filter === "results" ? "Henüz girilmiş bir sınav veya quiz sonucu yok" : "Yaklaşan sınav bulunmuyor"}
          </Text>
          <Text style={styles.emptyFilterSubtitle}>
            {filter === "results"
              ? "Tamamlanan sınavlarınızı düzenleyerek veya yeni değerlendirme ekleyerek quiz, sözlü ve sınav notlarınızı kaydedebilirsiniz."
              : "Harika! Şu an için takvimde bekleyen bir sınav veya quiz görünmüyor."}
          </Text>
          {filter === "results" ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sonuç veya not ekle"
              onPress={onAddExam}
              style={styles.actionFilterBtn}
            >
              <Text style={styles.actionFilterBtnText}>+ Sonuç / Not Ekle</Text>
            </Pressable>
          ) : null}
        </Card>
      ) : (
        <View style={styles.examList}>
          {filteredExams.map(exam => {
            const daysLeft = daysBetweenKeys(todayKey, exam.dateKey);
            const isPast = daysLeft < 0;
            const isToday = daysLeft === 0;
            const hasScore = exam.score !== undefined;
            const isUrgent = !isPast && daysLeft <= 3 && !hasScore;
            const isConfirming = deleteConfirmId === exam.id;

            const dateObj = fromDateKey(exam.dateKey);
            const formattedDate = dateObj.toLocaleDateString("tr-TR", {
              day: "numeric",
              month: "long",
              weekday: "short",
            });

            const scoreColor = hasScore ? getScoreColor(exam.score!, exam.maxScore) : undefined;

            return (
              <Card key={exam.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.badgeRow}>
                    <View
                      style={[
                        styles.typeBadge,
                        isUrgent && styles.urgentBadge,
                        isPast && !hasScore && styles.pastBadge,
                      ]}
                    >
                      <Text
                        style={[styles.typeText, isUrgent && styles.urgentText, isPast && !hasScore && styles.pastText]}
                      >
                        {EXAM_TYPE_LABELS[exam.examType] ?? "Sınav"}
                      </Text>
                    </View>

                    {hasScore ? (
                      <View style={[styles.statusBadge, styles.statusBadgeCompleted]}>
                        <Ionicons name="checkmark-done" size={12} color={mobileTheme.colors.success} />
                        <Text style={styles.statusTextCompleted}>Açıklandı</Text>
                      </View>
                    ) : (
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
                    )}
                  </View>

                  {/* Eylem butonları */}
                  <View style={styles.actionButtons}>
                    <Pressable
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Sınavı veya notu düzenle"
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
                    <Text style={styles.confirmText}>Bu sınav ve sonuç kaydını silmek istiyor musun?</Text>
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
                    <View style={styles.titleAndScoreRow}>
                      <Text style={styles.courseName}>{exam.courseName}</Text>
                      {hasScore ? (
                        <View
                          style={[styles.scoreBox, { borderColor: scoreColor, backgroundColor: `${scoreColor}15` }]}
                        >
                          <Text style={[styles.scoreNumber, { color: scoreColor }]}>{exam.score}</Text>
                          <Text style={[styles.scoreMax, { color: scoreColor }]}>/{exam.maxScore ?? 100}</Text>
                        </View>
                      ) : null}
                    </View>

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

                    {exam.feedback ? (
                      <View style={styles.feedbackBox}>
                        <Ionicons name="chatbubble-ellipses-outline" size={14} color={mobileTheme.colors.primary} />
                        <Text style={styles.feedbackText}>{exam.feedback}</Text>
                      </View>
                    ) : null}

                    {/* Aksiyon Butonları: Sınav yapılmışsa ve not yoksa "Not Gir", gelecekteyse "Odaklan" */}
                    {!hasScore && isPast ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${exam.courseName} için not veya sonuç gir`}
                        onPress={() => onEditExam(exam)}
                        style={styles.addScoreBtn}
                      >
                        <Ionicons name="ribbon-outline" size={15} color={mobileTheme.colors.primary} />
                        <Text style={styles.addScoreBtnText}>Sınav / Quiz Notu Gir</Text>
                      </Pressable>
                    ) : onFocusExam && !isPast && !hasScore ? (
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
      )}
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
    flex: 1,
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
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  emptyFilterCard: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyFilterTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  emptyFilterSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
  actionFilterBtn: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  actionFilterBtnText: {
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
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  statusBadgeCompleted: {
    backgroundColor: `${mobileTheme.colors.success}15`,
    borderWidth: 1,
    borderColor: `${mobileTheme.colors.success}40`,
  },
  statusTextCompleted: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.success,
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
  titleAndScoreRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  courseName: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  scoreBox: {
    flexDirection: "row",
    alignItems: "baseline",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
  },
  scoreNumber: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    fontWeight: "800",
  },
  scoreMax: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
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
  feedbackBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  feedbackText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  addScoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    marginTop: 4,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  addScoreBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.primary,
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
