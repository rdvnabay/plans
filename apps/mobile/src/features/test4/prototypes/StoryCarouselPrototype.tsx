import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { FlowActivity } from "../types";
import { getCategoryTokens } from "./DialArcPrototype";

export type StoryCarouselPrototypeProps = {
  activities: FlowActivity[];
  onToggleComplete: (id: string) => void;
};

export function StoryCarouselPrototype({ activities, onToggleComplete }: StoryCarouselPrototypeProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const activeIdx = activities.findIndex(a => a.isCurrent);
    return activeIdx >= 0 ? activeIdx : 0;
  });

  const currentActivity = activities[currentIndex] ?? activities[0];
  const tokens = currentActivity ? getCategoryTokens(currentActivity.category) : null;

  const handlePrev = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : activities.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev < activities.length - 1 ? prev + 1 : 0));
  };

  return (
    <View style={styles.container}>
      {/* 1. Hikaye Çubuğu / Story Segments */}
      <View style={styles.storySegmentsRow}>
        {activities.map((act, index) => {
          const isActive = index === currentIndex;
          const isDone = act.isCompleted;
          return (
            <Pressable
              key={act.id}
              accessibilityRole="button"
              accessibilityLabel={`Aşama ${index + 1}: ${act.title}`}
              onPress={() => setCurrentIndex(index)}
              style={styles.segmentPressArea}
            >
              <View
                style={[
                  styles.storySegmentBar,
                  isDone && styles.storySegmentDone,
                  isActive && styles.storySegmentActive,
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      {/* 2. Odak Hikaye Kartı */}
      {currentActivity && tokens ? (
        <Card style={[styles.storyCard, { borderColor: tokens.color }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.categoryBadge, { backgroundColor: tokens.soft }]}>
              <Ionicons name={currentActivity.icon} size={14} color={tokens.text} />
              <Text style={[styles.categoryBadgeText, { color: tokens.text }]}>{currentActivity.categoryLabel}</Text>
            </View>

            <Text style={styles.stepCounter}>
              {currentIndex + 1} / {activities.length}
            </Text>
          </View>

          <View style={styles.timeBanner}>
            <Ionicons name="time-outline" size={16} color={mobileTheme.colors.textSecondary} />
            <Text style={styles.timeBannerText}>
              {currentActivity.startTime} – {currentActivity.endTime} ({currentActivity.durationMinutes} dk)
            </Text>
          </View>

          <View style={styles.storyBody}>
            <Text style={styles.storyTitle}>{currentActivity.title}</Text>

            {currentActivity.targetMetric ? (
              <View style={styles.targetRow}>
                <Ionicons name="navigate-outline" size={16} color={tokens.color} />
                <Text style={styles.targetText}>{currentActivity.targetMetric}</Text>
              </View>
            ) : null}

            {currentActivity.notes ? <Text style={styles.storyNotes}>{currentActivity.notes}</Text> : null}
          </View>

          {/* Aksiyon ve Navigasyon Düğmeleri */}
          <View style={styles.footerControls}>
            <View style={styles.navRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Önceki görev"
                onPress={handlePrev}
                style={styles.navBtn}
              >
                <Ionicons name="chevron-back" size={20} color={mobileTheme.colors.text} />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => onToggleComplete(currentActivity.id)}
                style={[styles.toggleBtn, currentActivity.isCompleted && styles.toggleBtnDone]}
              >
                <Ionicons
                  name={currentActivity.isCompleted ? "checkmark-circle" : "ellipse-outline"}
                  size={20}
                  color={currentActivity.isCompleted ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
                />
                <Text style={[styles.toggleBtnText, currentActivity.isCompleted && styles.toggleBtnTextDone]}>
                  {currentActivity.isCompleted ? "Tamamlandı" : "Görevi Bitir"}
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Sonraki görev"
                onPress={handleNext}
                style={styles.navBtn}
              >
                <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.text} />
              </Pressable>
            </View>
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
  storySegmentsRow: {
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 2,
  },
  segmentPressArea: {
    flex: 1,
    paddingVertical: 4,
  },
  storySegmentBar: {
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.border,
  },
  storySegmentDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  storySegmentActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  storyCard: {
    padding: mobileTheme.spacing.lg,
    borderWidth: 2,
    minHeight: 260,
    justifyContent: "space-between",
    gap: mobileTheme.spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  categoryBadgeText: {
    ...mobileTheme.type.captionStrong,
  },
  stepCounter: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
  },
  timeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignSelf: "flex-start",
  },
  timeBannerText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  storyBody: {
    gap: 8,
    marginVertical: 4,
  },
  storyTitle: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  targetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  targetText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  storyNotes: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  footerControls: {
    marginTop: "auto",
    paddingTop: mobileTheme.spacing.sm,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  toggleBtn: {
    flex: 1,
    height: 44,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  toggleBtnDone: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  toggleBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  toggleBtnTextDone: {
    color: mobileTheme.colors.onPrimary,
  },
}));
