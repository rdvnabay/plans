import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytPlanItem, TytReviewTopic, TytStudyLog } from "./types";
import { formatMinutesLabel, getErrorCauseMeta, getSubjectMeta, resolveToneColors } from "./tytData";

type TytTodayTabProps = {
  planItems: readonly TytPlanItem[];
  todayLogs: readonly TytStudyLog[];
  suggestedReview: TytReviewTopic | null;
  onTogglePlanDone: (planId: string) => void;
  onStartTimerForPlan: (item: TytPlanItem) => void;
  onAcceptSuggestion: (review: TytReviewTopic) => void;
  onDismissSuggestion: (reviewId: string) => void;
  onOpenStudyLog: () => void;
  onOpenAddPlan: () => void;
};

/** Today focus view: KPIs, confirm-first mock-to-plan suggestion, and hourly/flexible tasks. */
export function TytTodayTab({
  planItems,
  todayLogs,
  suggestedReview,
  onTogglePlanDone,
  onStartTimerForPlan,
  onAcceptSuggestion,
  onDismissSuggestion,
  onOpenStudyLog,
  onOpenAddPlan,
}: TytTodayTabProps) {
  const totalMinutes = todayLogs.reduce((sum, item) => sum + item.minutes, 0);
  const totalQuestions = todayLogs.reduce((sum, item) => sum + item.correct + item.incorrect, 0);
  const doneCount = planItems.filter(item => item.done).length;

  const sortedItems = [...planItems].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.timeSlot && b.timeSlot) return a.timeSlot.localeCompare(b.timeSlot);
    if (a.timeSlot) return -1;
    if (b.timeSlot) return 1;
    return 0;
  });

  return (
    <View style={styles.root}>
      <View style={styles.kpiRow}>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Bugün çalışma</Text>
          <Text style={styles.kpiValue}>{totalMinutes === 0 ? "0 dk" : formatMinutesLabel(totalMinutes)}</Text>
          <Text style={styles.kpiSub}>
            {totalQuestions} soru · {todayLogs.length} oturum
          </Text>
        </Card>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Bugünkü akış</Text>
          <Text style={styles.kpiValue}>
            {doneCount}/{planItems.length}
          </Text>
          <Text style={styles.kpiSub}>
            {planItems.length > 0 && doneCount === planItems.length ? "Plan tamamlandı" : "Adım adım ilerle"}
          </Text>
        </Card>
      </View>

      {suggestedReview ? (
        <SuggestionCard
          review={suggestedReview}
          onAccept={() => onAcceptSuggestion(suggestedReview)}
          onDismiss={() => onDismissSuggestion(suggestedReview.id)}
        />
      ) : null}

      <SectionHeader title="Bugünün Planı" actionLabel="+ Planla" onAction={onOpenAddPlan} />

      {sortedItems.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Bugün için plan eklenmedi</Text>
          <Text style={styles.emptyText}>Tek bir konu seçip saatli ya da esnek akış başlatabilirsin.</Text>
          <Button label="Bugüne Konu Ekle" variant="secondary" onPress={onOpenAddPlan} />
        </Card>
      ) : (
        <View style={styles.list}>
          {sortedItems.map(item => {
            const subject = getSubjectMeta(item.section);
            const tone = resolveToneColors(subject.tone);
            return (
              <Card key={item.id} style={[styles.planCard, item.done && styles.planCardDone]}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: item.done }}
                  accessibilityLabel={`${subject.label} ${item.topic} görevini ${item.done ? "geri al" : "tamamla"}`}
                  onPress={() => onTogglePlanDone(item.id)}
                  style={styles.checkArea}
                >
                  <Ionicons
                    name={item.done ? "checkmark-circle" : "ellipse-outline"}
                    size={24}
                    color={item.done ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                  />
                </Pressable>

                <View style={styles.planBody}>
                  <View style={styles.badgeRow}>
                    <View style={[styles.subjectBadge, { backgroundColor: tone.softBg }]}>
                      <Text style={[styles.subjectBadgeText, { color: tone.color }]}>{subject.shortLabel}</Text>
                    </View>
                    <Text style={styles.slotText}>{item.timeSlot ?? "Gün içinde"}</Text>
                    {item.recurring ? <Text style={styles.tagMuted}>Tekrarlı</Text> : null}
                    {item.source === "mock_loop" ? <Text style={styles.tagAccent}>Denemeden</Text> : null}
                  </View>
                  <Text style={[styles.topicTitle, item.done && styles.topicTitleDone]}>{item.topic}</Text>
                  <Text style={styles.planMeta}>
                    {item.targetMinutes} dk hedef · {item.targetQuestions} soru
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.topic} için kronometre aç`}
                  onPress={() => onStartTimerForPlan(item)}
                  style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}
                >
                  <Ionicons name="timer-outline" size={20} color={mobileTheme.colors.primaryDeep} />
                </Pressable>
              </Card>
            );
          })}
        </View>
      )}

      <Button label="Çalışma Kaydet · Kronometre" onPress={onOpenStudyLog} />
    </View>
  );
}

type SuggestionCardProps = {
  review: TytReviewTopic;
  onAccept: () => void;
  onDismiss: () => void;
};

function SuggestionCard({ review, onAccept, onDismiss }: SuggestionCardProps) {
  const subject = getSubjectMeta(review.section);
  const cause = getErrorCauseMeta(review.cause);
  return (
    <Card style={styles.suggestionCard}>
      <View style={styles.suggestionTop}>
        <View style={styles.suggestionPill}>
          <Ionicons name="sparkles-outline" size={14} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.suggestionPillText}>Deneme → Plan Döngüsü</Text>
        </View>
        <Text style={styles.suggestionInterval}>{review.intervalDays}g tekrar</Text>
      </View>
      <Text style={styles.suggestionTitle}>
        {subject.label} · {review.topic}
      </Text>
      <Text style={styles.suggestionNote}>
        {cause.label}: {review.wrongNote}
      </Text>
      <View style={styles.suggestionActions}>
        <Pressable
          accessibilityRole="button"
          onPress={onAccept}
          style={({ pressed }) => [styles.acceptButton, pressed && styles.pressed]}
        >
          <Ionicons name="add-circle-outline" size={18} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.acceptText}>Bugüne Ekle</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onDismiss}
          style={({ pressed }) => [styles.dismissButton, pressed && styles.pressed]}
        >
          <Text style={styles.dismissText}>Sonra</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  kpiRow: { flexDirection: "row", gap: 12 },
  kpiCard: { flex: 1, gap: 4 },
  kpiLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  kpiValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  kpiSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  suggestionCard: {
    gap: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  suggestionTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  suggestionPill: { flexDirection: "row", alignItems: "center", gap: 6 },
  suggestionPillText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep, fontWeight: "700" },
  suggestionInterval: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep },
  suggestionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  suggestionNote: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  suggestionActions: { flexDirection: "row", gap: 10, paddingTop: 4 },
  acceptButton: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 14,
  },
  acceptText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary, fontWeight: "700" },
  dismissButton: {
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  dismissText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  list: { gap: 10 },
  planCard: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
  planCardDone: { opacity: 0.72 },
  checkArea: {
    minWidth: mobileTheme.touchTarget.min,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
  planBody: { flex: 1, gap: 4 },
  badgeRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  subjectBadge: { borderRadius: mobileTheme.radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  subjectBadgeText: { ...mobileTheme.type.caption, fontWeight: "700" },
  slotText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  tagMuted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  tagAccent: { ...mobileTheme.type.caption, color: mobileTheme.colors.accent, fontWeight: "600" },
  topicTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  topicTitleDone: { textDecorationLine: "line-through", color: mobileTheme.colors.textSecondary },
  planMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  playButton: {
    minWidth: mobileTheme.touchTarget.min,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: { gap: mobileTheme.spacing.sm, alignItems: "flex-start" },
  emptyTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  emptyText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.78 },
}));
