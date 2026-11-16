import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { FlowActivity } from "../types";
import { getCategoryTokens } from "./DialArcPrototype";

export type BentoGridPrototypeProps = {
  activities: FlowActivity[];
  onToggleComplete: (id: string) => void;
};

export function BentoGridPrototype({ activities, onToggleComplete }: BentoGridPrototypeProps) {
  const currentActivity = useMemo(
    () => activities.find(a => a.isCurrent) ?? activities.find(a => !a.isCompleted) ?? activities[0],
    [activities]
  );

  const completedActivities = useMemo(() => activities.filter(a => a.isCompleted), [activities]);
  const upcomingActivities = useMemo(
    () => activities.filter(a => a.id !== currentActivity?.id && !a.isCompleted),
    [activities, currentActivity]
  );

  const totalMinutes = useMemo(() => activities.reduce((acc, a) => acc + a.durationMinutes, 0), [activities]);
  const doneMinutes = useMemo(
    () => completedActivities.reduce((acc, a) => acc + a.durationMinutes, 0),
    [completedActivities]
  );
  const progressPct = totalMinutes > 0 ? Math.round((doneMinutes / totalMinutes) * 100) : 0;

  const currentTokens = currentActivity ? getCategoryTokens(currentActivity.category) : null;

  return (
    <View style={styles.container}>
      {/* 1. Hero Odak Kartı (Büyük Bento Hücresi) */}
      {currentActivity && currentTokens ? (
        <Card style={[styles.heroCard, { borderColor: currentTokens.color }]}>
          <View style={styles.heroHeader}>
            <View style={[styles.liveBadge, { backgroundColor: currentTokens.soft }]}>
              <View style={[styles.pulseDot, { backgroundColor: currentTokens.color }]} />
              <Text style={[styles.liveText, { color: currentTokens.text }]}>ŞİMDİ ODAKTA</Text>
            </View>
            <Text style={styles.heroTime}>
              {currentActivity.startTime} – {currentActivity.endTime}
            </Text>
          </View>

          <View style={styles.heroBody}>
            <Text style={styles.heroTitle}>{currentActivity.title}</Text>
            {currentActivity.targetMetric ? (
              <View style={styles.metricBadge}>
                <Ionicons name="navigate-outline" size={13} color={currentTokens.text} />
                <Text style={[styles.metricText, { color: currentTokens.text }]}>{currentActivity.targetMetric}</Text>
              </View>
            ) : null}
            {currentActivity.notes ? (
              <Text style={styles.heroNotes} numberOfLines={2}>
                {currentActivity.notes}
              </Text>
            ) : null}
          </View>

          <View style={styles.heroFooter}>
            <View style={styles.durationPill}>
              <Ionicons name="hourglass-outline" size={14} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.durationText}>{currentActivity.durationMinutes} dakika</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => onToggleComplete(currentActivity.id)}
              style={[styles.heroActionBtn, currentActivity.isCompleted && styles.heroActionBtnDone]}
            >
              <Ionicons
                name={currentActivity.isCompleted ? "checkmark" : "checkbox-outline"}
                size={16}
                color={currentActivity.isCompleted ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
              />
              <Text style={[styles.heroActionBtnText, currentActivity.isCompleted && styles.heroActionBtnTextDone]}>
                {currentActivity.isCompleted ? "Bitti" : "Tamamla"}
              </Text>
            </Pressable>
          </View>
        </Card>
      ) : null}

      {/* 2. İkili Küçük Bento Hücreleri (İlerleme & Sıradaki) */}
      <View style={styles.twoColRow}>
        {/* Sol Bento: Günün Skoru */}
        <Card style={styles.halfCard}>
          <View style={styles.halfCardHeader}>
            <Ionicons name="trophy-outline" size={16} color={mobileTheme.colors.warning} />
            <Text style={styles.halfCardLabel}>Gün İlerlemesi</Text>
          </View>
          <Text style={styles.scoreBig}>%{progressPct}</Text>
          <Text style={styles.scoreSub}>
            {completedActivities.length}/{activities.length} aktivite ({doneMinutes}/{totalMinutes} dk)
          </Text>
        </Card>

        {/* Sağ Bento: Sıradaki Görev */}
        <Card style={styles.halfCard}>
          <View style={styles.halfCardHeader}>
            <Ionicons name="arrow-forward-outline" size={16} color={mobileTheme.colors.info} />
            <Text style={styles.halfCardLabel}>Sıradaki Durak</Text>
          </View>
          {upcomingActivities[0] ? (
            <View style={styles.nextBody}>
              <Text style={styles.nextTime}>{upcomingActivities[0].startTime}</Text>
              <Text style={styles.nextTitle} numberOfLines={2}>
                {upcomingActivities[0].title}
              </Text>
            </View>
          ) : (
            <View style={styles.emptyNext}>
              <Ionicons name="checkmark-done" size={20} color={mobileTheme.colors.success} />
              <Text style={styles.emptyNextText}>Tüm planlar tamamlandı!</Text>
            </View>
          )}
        </Card>
      </View>

      {/* 3. Kalan Tüm Akış Listesi */}
      <Card style={styles.listCard}>
        <Text style={styles.listSectionTitle}>Kalan Akış Adımları</Text>
        <View style={styles.listWrapper}>
          {activities.map(act => {
            const tokens = getCategoryTokens(act.category);
            return (
              <Pressable
                key={act.id}
                accessibilityRole="button"
                onPress={() => onToggleComplete(act.id)}
                style={[styles.listItem, act.isCompleted && styles.listItemDone]}
              >
                <View style={[styles.listCatIndicator, { backgroundColor: tokens.color }]} />
                <View style={styles.listTimeWrap}>
                  <Text style={styles.listTimeText}>{act.startTime}</Text>
                  <Text style={styles.listDurationText}>{act.durationMinutes} dk</Text>
                </View>
                <View style={styles.listContentWrap}>
                  <Text style={[styles.listTitle, act.isCompleted && styles.listTitleDone]} numberOfLines={1}>
                    {act.title}
                  </Text>
                  {act.targetMetric ? (
                    <Text style={styles.listMetricText} numberOfLines={1}>
                      {act.targetMetric}
                    </Text>
                  ) : null}
                </View>
                <Ionicons
                  name={act.isCompleted ? "checkmark-circle" : "ellipse-outline"}
                  size={20}
                  color={act.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                />
              </Pressable>
            );
          })}
        </View>
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.md,
  },
  heroCard: {
    padding: mobileTheme.spacing.md,
    borderWidth: 2,
    gap: mobileTheme.spacing.sm,
  },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    ...mobileTheme.type.captionStrong,
    letterSpacing: 0.5,
  },
  heroTime: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  heroBody: {
    gap: 4,
    marginVertical: 4,
  },
  heroTitle: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
  },
  metricBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
  },
  metricText: {
    ...mobileTheme.type.captionStrong,
  },
  heroNotes: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  heroFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    paddingTop: mobileTheme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  durationPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  durationText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  heroActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  heroActionBtnDone: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  heroActionBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  heroActionBtnTextDone: {
    color: mobileTheme.colors.onPrimary,
  },
  twoColRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.sm,
  },
  halfCard: {
    flex: 1,
    padding: mobileTheme.spacing.sm,
    gap: 6,
    justifyContent: "space-between",
  },
  halfCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  halfCardLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  scoreBig: {
    ...mobileTheme.type.display,
    color: mobileTheme.colors.text,
  },
  scoreSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  nextBody: {
    gap: 2,
  },
  nextTime: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.info,
  },
  nextTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  emptyNext: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
  },
  emptyNextText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.success,
  },
  listCard: {
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.sm,
  },
  listSectionTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  listWrapper: {
    gap: 8,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  listItemDone: {
    opacity: 0.6,
  },
  listCatIndicator: {
    width: 3,
    height: 28,
    borderRadius: 2,
  },
  listTimeWrap: {
    width: 52,
  },
  listTimeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  listDurationText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  listContentWrap: {
    flex: 1,
  },
  listTitle: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  listTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  listMetricText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
}));
