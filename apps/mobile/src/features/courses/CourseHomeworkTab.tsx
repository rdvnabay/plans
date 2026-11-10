import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { daysBetweenKeys, fromDateKey, toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import type { CourseHomework } from "./courseHomeworkPreferences";

type HomeworkTabProps = {
  homeworkList: readonly CourseHomework[];
  onAddHomework: () => void;
  onEditHomework: (hw: CourseHomework) => void;
  onDeleteHomework: (id: string) => void;
  onToggleComplete: (id: string) => void;
};

export function CourseHomeworkTab({
  homeworkList,
  onAddHomework,
  onEditHomework,
  onDeleteHomework,
  onToggleComplete,
}: HomeworkTabProps) {
  const now = useNow();
  const todayKey = toDateKey(now);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const sortedList = [...homeworkList].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.dueDateKey.localeCompare(b.dueDateKey);
  });

  if (sortedList.length === 0) {
    return (
      <EmptyState
        icon="document-text-outline"
        title="Henüz ödev eklenmedi"
        message="Ders ödevlerini, teslim tarihlerini ve açıklamalarını kaydederek ödev takibini yapabilirsin."
        actionLabel="Ödev Ekle"
        onAction={onAddHomework}
      />
    );
  }

  const pendingCount = sortedList.filter(h => !h.completed).length;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerTextGroup}>
          <Text style={styles.sectionTitle}>Ödevler & Teslimler</Text>
          <Text style={styles.sectionSubtitle}>
            {pendingCount > 0 ? `${pendingCount} bekleyen ödev` : "Tüm ödevler tamamlandı!"}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yeni ödev ekle"
          onPress={onAddHomework}
          style={styles.addMiniBtn}
        >
          <Ionicons name="add" size={16} color={mobileTheme.colors.primary} />
          <Text style={styles.addMiniText}>Ödev Ekle</Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        {sortedList.map(hw => {
          const daysLeft = daysBetweenKeys(todayKey, hw.dueDateKey);
          const isPast = daysLeft < 0;
          const isToday = daysLeft === 0;
          const isUrgent = !hw.completed && !isPast && daysLeft <= 2;
          const isConfirming = deleteConfirmId === hw.id;

          const dateObj = fromDateKey(hw.dueDateKey);
          const formattedDate = dateObj.toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            weekday: "short",
          });

          return (
            <Card key={hw.id} style={[styles.card, hw.completed && styles.cardCompleted]}>
              <View style={styles.cardTop}>
                <View style={styles.badgeRow}>
                  <View style={styles.courseBadge}>
                    <Text style={styles.courseBadgeText}>{hw.courseName}</Text>
                  </View>

                  <View
                    style={[
                      styles.dueBadge,
                      hw.completed && styles.dueBadgeCompleted,
                      !hw.completed && isUrgent && styles.dueBadgeUrgent,
                      !hw.completed && isPast && styles.dueBadgePast,
                    ]}
                  >
                    <Ionicons
                      name={hw.completed ? "checkmark-done" : isToday ? "flame" : "time-outline"}
                      size={12}
                      color={
                        hw.completed
                          ? mobileTheme.colors.success
                          : isPast || isUrgent || isToday
                            ? mobileTheme.colors.danger
                            : mobileTheme.colors.primary
                      }
                    />
                    <Text
                      style={[
                        styles.dueBadgeText,
                        hw.completed && styles.dueTextCompleted,
                        !hw.completed && (isUrgent || isToday || isPast) && styles.dueTextUrgent,
                      ]}
                    >
                      {hw.completed
                        ? "Tamamlandı"
                        : isToday
                          ? "Bugün Teslim!"
                          : isPast
                            ? `${Math.abs(daysLeft)} gün gecikti`
                            : `${daysLeft} gün kaldı`}
                    </Text>
                  </View>
                </View>

                {/* Eylem Butonları */}
                <View style={styles.actionButtons}>
                  <Pressable
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Ödevi düzenle"
                    onPress={() => onEditHomework(hw)}
                    style={styles.iconBtn}
                  >
                    <Ionicons name="create-outline" size={16} color={mobileTheme.colors.textMuted} />
                  </Pressable>
                  <Pressable
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Ödevi sil"
                    onPress={() => setDeleteConfirmId(isConfirming ? null : hw.id)}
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
                  <Text style={styles.confirmText}>Bu ödevi silmek istiyor musun?</Text>
                  <View style={styles.confirmRow}>
                    <Pressable style={[styles.confirmBtn, styles.cancelBtn]} onPress={() => setDeleteConfirmId(null)}>
                      <Text style={styles.cancelText}>Vazgeç</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.confirmBtn, styles.deleteBtn]}
                      onPress={() => {
                        onDeleteHomework(hw.id);
                        setDeleteConfirmId(null);
                      }}
                    >
                      <Text style={styles.deleteText}>Sil</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: hw.completed }}
                    accessibilityLabel={`${hw.title} ödevini tamamlandı olarak işaretle`}
                    onPress={() => onToggleComplete(hw.id)}
                    style={styles.mainContentRow}
                  >
                    <View style={[styles.checkbox, hw.completed && styles.checkboxCompleted]}>
                      {hw.completed ? (
                        <Ionicons name="checkmark" size={16} color={mobileTheme.colors.onPrimary} />
                      ) : null}
                    </View>
                    <View style={styles.textContent}>
                      <Text style={[styles.hwTitle, hw.completed && styles.hwTitleCompleted]} numberOfLines={2}>
                        {hw.title}
                      </Text>
                      {hw.description ? (
                        <Text style={[styles.hwDesc, hw.completed && styles.hwDescCompleted]} numberOfLines={2}>
                          {hw.description}
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>

                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={13} color={mobileTheme.colors.textMuted} />
                      <Text style={styles.metaText}>{formattedDate}</Text>
                    </View>
                    {hw.dueTime ? (
                      <View style={styles.metaItem}>
                        <Ionicons name="time-outline" size={13} color={mobileTheme.colors.textMuted} />
                        <Text style={styles.metaText}>{hw.dueTime}</Text>
                      </View>
                    ) : null}
                  </View>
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
  list: {
    gap: 12,
  },
  card: {
    padding: 16,
    gap: 10,
  },
  cardCompleted: {
    opacity: 0.7,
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
  courseBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  courseBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  dueBadge: {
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
  dueBadgeCompleted: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  dueBadgeUrgent: {
    borderColor: mobileTheme.colors.danger,
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  dueBadgePast: {
    borderColor: mobileTheme.colors.danger,
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  dueBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  dueTextCompleted: {
    color: mobileTheme.colors.success,
  },
  dueTextUrgent: {
    color: mobileTheme.colors.danger,
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconBtn: {
    padding: 6,
  },
  mainContentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  checkboxCompleted: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  textContent: {
    flex: 1,
    gap: 4,
  },
  hwTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  hwTitleCompleted: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  hwDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  hwDescCompleted: {
    color: mobileTheme.colors.textMuted,
  },
  metaRow: {
    flexDirection: "row",
    gap: 12,
    paddingLeft: 34,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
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
