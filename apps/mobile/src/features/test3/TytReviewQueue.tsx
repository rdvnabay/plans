import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytReviewTopic } from "./types";
import { SPACED_INTERVALS, getErrorCauseMeta, getSubjectMeta, resolveToneColors } from "./tytData";

type TytReviewQueueProps = {
  reviews: readonly TytReviewTopic[];
  onAdvanceReview: (reviewId: string) => void;
  onPlanReview: (review: TytReviewTopic) => void;
};

/** Farabi-inspired 1-3-7-30-90 spaced repetition queue with explicit Today-plan scheduling. */
export function TytReviewQueue({ reviews, onAdvanceReview, onPlanReview }: TytReviewQueueProps) {
  const sortedReviews = [...reviews].sort((a, b) => {
    if (a.isDueToday !== b.isDueToday) return a.isDueToday ? -1 : 1;
    return a.intervalDays - b.intervalDays;
  });

  return (
    <View style={styles.root}>
      <SectionHeader
        title="Aralıklı Tekrar (1·3·7·30·90)"
        trailing={<Text style={styles.dueCount}>{sortedReviews.filter(r => r.isDueToday).length} bugün hazır</Text>}
      />

      <View style={styles.reviewList}>
        {sortedReviews.map(review => {
          const subject = getSubjectMeta(review.section);
          const cause = getErrorCauseMeta(review.cause);
          const tone = resolveToneColors(subject.tone);
          return (
            <Card key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <View style={[styles.subjectChip, { backgroundColor: tone.softBg }]}>
                  <Text style={[styles.subjectChipText, { color: tone.color }]}>{subject.shortLabel}</Text>
                </View>
                <Text style={styles.reviewTopic}>{review.topic}</Text>
                <Text style={[styles.duePill, review.isDueToday && styles.duePillActive]}>{review.dueLabel}</Text>
              </View>

              <Text style={styles.reviewNote}>
                {cause.label}: {review.wrongNote}
              </Text>

              <View style={styles.intervalsRow}>
                {SPACED_INTERVALS.map(step => {
                  const active = step === review.intervalDays;
                  const passed = step < review.intervalDays;
                  return (
                    <View
                      key={step}
                      style={[styles.intervalDot, passed && styles.intervalPassed, active && styles.intervalCurrent]}
                    >
                      <Text style={[styles.intervalText, active && styles.intervalTextCurrent]}>{step}g</Text>
                    </View>
                  );
                })}
              </View>

              <View style={styles.reviewActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${review.topic} tekrarını tamamlandı işaretle`}
                  onPress={() => onAdvanceReview(review.id)}
                  style={({ pressed }) => [styles.reviewBtnPrimary, pressed && styles.pressed]}
                >
                  <Ionicons name="checkmark-done-outline" size={16} color={mobileTheme.colors.onPrimary} />
                  <Text style={styles.reviewBtnPrimaryText}>Tekrar Ettim</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${review.topic} konusunu bugüne planla`}
                  disabled={review.addedToPlan}
                  onPress={() => onPlanReview(review)}
                  style={({ pressed }) => [
                    styles.reviewBtnSecondary,
                    review.addedToPlan && styles.reviewBtnDisabled,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.reviewBtnSecondaryText}>
                    {review.addedToPlan ? "Planda Var" : "Bugüne Planla"}
                  </Text>
                </Pressable>
              </View>
            </Card>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.sm },
  dueCount: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep, fontWeight: "600" },
  reviewList: { gap: 10 },
  reviewCard: { gap: mobileTheme.spacing.sm },
  reviewTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  subjectChip: { borderRadius: mobileTheme.radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  subjectChipText: { ...mobileTheme.type.caption, fontWeight: "700" },
  reviewTopic: { flex: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  duePill: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  duePillActive: { color: mobileTheme.colors.warning, fontWeight: "700" },
  reviewNote: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  intervalsRow: { flexDirection: "row", gap: 6 },
  intervalDot: {
    flex: 1,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
  },
  intervalPassed: { backgroundColor: mobileTheme.colors.primarySoft },
  intervalCurrent: { backgroundColor: mobileTheme.colors.primary },
  intervalText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  intervalTextCurrent: { color: mobileTheme.colors.onPrimary, fontWeight: "700" },
  reviewActions: { flexDirection: "row", gap: 10 },
  reviewBtnPrimary: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  reviewBtnPrimaryText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary, fontWeight: "700" },
  reviewBtnSecondary: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  reviewBtnDisabled: { opacity: 0.55 },
  reviewBtnSecondaryText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep, fontWeight: "600" },
  pressed: { opacity: 0.8 },
}));
