import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { ActivityCategory, FlowActivity } from "../types";

export function getCategoryTokens(category: ActivityCategory): {
  color: string;
  soft: string;
  text: string;
} {
  switch (category) {
    case "study":
      return {
        color: mobileTheme.colors.info,
        soft: mobileTheme.colors.infoSoft,
        text: mobileTheme.colors.info,
      };
    case "sports":
      return {
        color: mobileTheme.colors.warning,
        soft: mobileTheme.colors.warningSoft,
        text: mobileTheme.colors.warning,
      };
    case "book":
      return {
        color: mobileTheme.colors.primary,
        soft: mobileTheme.colors.primarySoft,
        text: mobileTheme.colors.primary,
      };
    case "code":
      return {
        color: mobileTheme.colors.success,
        soft: mobileTheme.colors.successSoft,
        text: mobileTheme.colors.success,
      };
    case "break":
      return {
        color: mobileTheme.colors.warning,
        soft: mobileTheme.colors.warningSoft,
        text: mobileTheme.colors.warning,
      };
    case "prayer":
      return {
        color: mobileTheme.colors.info,
        soft: mobileTheme.colors.infoSoft,
        text: mobileTheme.colors.info,
      };
    default:
      return {
        color: mobileTheme.colors.textSecondary,
        soft: mobileTheme.colors.surfaceSoft,
        text: mobileTheme.colors.textSecondary,
      };
  }
}

export type DialArcPrototypeProps = {
  activities: FlowActivity[];
  onToggleComplete: (id: string) => void;
};

export function DialArcPrototype({ activities, onToggleComplete }: DialArcPrototypeProps) {
  const [selectedId, setSelectedId] = useState<string>(
    () => activities.find(a => a.isCurrent)?.id ?? activities[0]?.id ?? ""
  );

  const selectedActivity = useMemo(
    () => activities.find(a => a.id === selectedId) ?? activities[0],
    [activities, selectedId]
  );

  const completedCount = useMemo(() => activities.filter(a => a.isCompleted).length, [activities]);

  const activeTokens = selectedActivity ? getCategoryTokens(selectedActivity.category) : null;

  return (
    <View style={styles.container}>
      {/* 1. Üst Kadran ve 24 Saatlik Çember Temsili */}
      <Card style={styles.dialCard}>
        <View style={styles.dialHeaderRow}>
          <View>
            <Text style={styles.dialSub}>24 Saatlik Analog Zaman Döngüsü</Text>
            <Text style={styles.dialTitle}>Gün Kadranı & Ritim</Text>
          </View>
          <View style={styles.scoreBadge}>
            <Ionicons name="time" size={14} color={mobileTheme.colors.primary} />
            <Text style={styles.scoreText}>
              {completedCount}/{activities.length} Tamamlandı
            </Text>
          </View>
        </View>

        {/* Görsel Kadran Segmentleri */}
        <View style={styles.dialVisualWrap}>
          <View style={styles.dialOuterRing}>
            <View style={styles.dialCenterContent}>
              <Text style={styles.dialCenterTime}>{selectedActivity?.startTime ?? "12:00"}</Text>
              <Text style={styles.dialCenterLabel}>Seçili Dilim</Text>
              <View style={[styles.dialCenterPill, activeTokens ? { backgroundColor: activeTokens.soft } : null]}>
                <Text style={[styles.dialCenterPillText, activeTokens ? { color: activeTokens.text } : null]}>
                  {selectedActivity?.durationMinutes ?? 0} dk
                </Text>
              </View>
            </View>

            {/* Kadran etrafındaki saat dilimi butonları */}
            <View style={styles.segmentsRow}>
              {activities.map(act => {
                const isSelected = act.id === selectedId;
                const tokens = getCategoryTokens(act.category);
                return (
                  <Pressable
                    key={act.id}
                    accessibilityRole="button"
                    accessibilityLabel={act.title}
                    onPress={() => setSelectedId(act.id)}
                    style={[
                      styles.segmentChip,
                      { borderColor: tokens.color },
                      isSelected && [styles.segmentChipSelected, { backgroundColor: tokens.soft }],
                      act.isCompleted && styles.segmentChipDone,
                    ]}
                  >
                    <Ionicons
                      name={act.isCompleted ? "checkmark" : act.icon}
                      size={14}
                      color={act.isCompleted ? mobileTheme.colors.success : tokens.text}
                    />
                    <Text
                      style={[
                        styles.segmentChipText,
                        isSelected && { color: tokens.text, ...mobileTheme.type.captionStrong },
                      ]}
                      numberOfLines={1}
                    >
                      {act.startTime}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Card>

      {/* 2. Seçili Aktivitenin Odak Kartı */}
      {selectedActivity && activeTokens ? (
        <Card style={styles.focusCard}>
          <View style={styles.focusTopRow}>
            <View style={[styles.categoryPill, { backgroundColor: activeTokens.soft }]}>
              <Ionicons name={selectedActivity.icon} size={13} color={activeTokens.text} />
              <Text style={[styles.categoryText, { color: activeTokens.text }]}>{selectedActivity.categoryLabel}</Text>
            </View>
            <Text style={styles.timeRangeText}>
              {selectedActivity.startTime} – {selectedActivity.endTime}
            </Text>
          </View>

          <Text style={styles.focusTitle}>{selectedActivity.title}</Text>

          {selectedActivity.targetMetric ? (
            <View style={styles.metricRow}>
              <Ionicons name="flag-outline" size={14} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.metricText}>Hedef: {selectedActivity.targetMetric}</Text>
            </View>
          ) : null}

          {selectedActivity.notes ? <Text style={styles.notesText}>{selectedActivity.notes}</Text> : null}

          <View style={styles.actionRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => onToggleComplete(selectedActivity.id)}
              style={[styles.completeBtn, selectedActivity.isCompleted && styles.completeBtnActive]}
            >
              <Ionicons
                name={selectedActivity.isCompleted ? "checkmark-circle" : "ellipse-outline"}
                size={18}
                color={selectedActivity.isCompleted ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.completeBtnText, selectedActivity.isCompleted && styles.completeBtnTextActive]}>
                {selectedActivity.isCompleted ? "Tamamlandı" : "Tamamla"}
              </Text>
            </Pressable>
          </View>
        </Card>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.md,
  },
  dialCard: {
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.md,
  },
  dialHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  dialSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  dialTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  scoreText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  dialVisualWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: mobileTheme.spacing.sm,
  },
  dialOuterRing: {
    width: "100%",
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    gap: mobileTheme.spacing.md,
  },
  dialCenterContent: {
    alignItems: "center",
    gap: 2,
  },
  dialCenterTime: {
    ...mobileTheme.type.display,
    color: mobileTheme.colors.text,
  },
  dialCenterLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  dialCenterPill: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    marginTop: 4,
  },
  dialCenterPillText: {
    ...mobileTheme.type.captionStrong,
  },
  segmentsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
    width: "100%",
  },
  segmentChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
  },
  segmentChipSelected: {
    borderWidth: 2,
  },
  segmentChipDone: {
    borderColor: mobileTheme.colors.success,
  },
  segmentChipText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  focusCard: {
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.sm,
  },
  focusTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  categoryText: {
    ...mobileTheme.type.captionStrong,
  },
  timeRangeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  focusTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  metricRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metricText: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
  },
  notesText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  actionRow: {
    marginTop: 4,
  },
  completeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 44,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  completeBtnActive: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  completeBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  completeBtnTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
}));
