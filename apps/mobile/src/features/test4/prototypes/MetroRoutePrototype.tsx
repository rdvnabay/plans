import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { FlowActivity } from "../types";
import { getCategoryTokens } from "./DialArcPrototype";

export type MetroRoutePrototypeProps = {
  activities: FlowActivity[];
  onToggleComplete: (id: string) => void;
};

export function MetroRoutePrototype({ activities, onToggleComplete }: MetroRoutePrototypeProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const completedCount = useMemo(() => activities.filter(a => a.isCompleted).length, [activities]);
  const currentAct = useMemo(() => {
    return activities.find(a => a.isCurrent) ?? activities.find(a => !a.isCompleted) ?? activities[0];
  }, [activities]);

  return (
    <View style={styles.container}>
      {/* 1. Metro Hattı Özet Kartı */}
      <Card style={styles.headerCard}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={styles.routePill}>
              <Ionicons name="git-branch-outline" size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.routePillText}>M1 MERKEZ HATTI</Text>
            </View>
            <Text style={styles.headerTitle}>Günlük Rota & Duraklar</Text>
          </View>

          <View style={styles.progressCircle}>
            <Text style={styles.progressCount}>{completedCount}</Text>
            <Text style={styles.progressTotal}>/{activities.length}</Text>
          </View>
        </View>

        {currentAct ? (
          <View style={styles.nextStationBanner}>
            <Ionicons name="train-outline" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.nextStationText}>
              Sıradaki İstasyon: <Text style={styles.nextStationName}>{currentAct.title}</Text> ({currentAct.startTime})
            </Text>
          </View>
        ) : null}
      </Card>

      {/* 2. Dikey Metro Hattı & İstasyonlar */}
      <View style={styles.metroTrackContainer}>
        {activities.map((act, index) => {
          const isLast = index === activities.length - 1;
          const isExpanded = expandedId === act.id;
          const isTransfer = act.category === "break";
          const actTokens = getCategoryTokens(act.category);

          return (
            <View key={act.id} style={styles.stationRow}>
              {/* Sol: Metro Hattı ve Durak Noktası */}
              <View style={styles.trackCol}>
                {/* Sürekli Dikey Bağlantı Çizgisi */}
                <View
                  style={[
                    styles.continuousTrackLine,
                    index === 0 && styles.continuousTrackLineStart,
                    isLast && styles.continuousTrackLineEnd,
                    act.isCompleted ? styles.trackLineDone : styles.trackLinePending,
                  ]}
                />

                {/* İstasyon Noktası (Node) - Sağdaki içeriğin tam ortalama noktasında */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${act.title} istasyonu`}
                  onPress={() => setExpandedId(prev => (prev === act.id ? null : act.id))}
                  style={[
                    styles.stationNode,
                    { borderColor: actTokens.color },
                    act.isCompleted && styles.stationNodeDone,
                    act.isCurrent && [styles.stationNodeCurrent, { borderColor: actTokens.color }],
                    isTransfer && styles.stationNodeTransfer,
                  ]}
                >
                  {act.isCompleted ? (
                    <Ionicons name="checkmark" size={18} color={mobileTheme.colors.onPrimary} />
                  ) : (
                    <Ionicons name={act.icon} size={act.isCurrent ? 22 : 19} color={actTokens.color} />
                  )}
                </Pressable>
              </View>

              {/* Sağ: İstasyon Kartı ve Bilgisi */}
              <View style={styles.stationContentCol}>
                <Pressable
                  onPress={() => setExpandedId(prev => (prev === act.id ? null : act.id))}
                  style={({ pressed }) => [
                    styles.stationCard,
                    act.isCurrent && [styles.stationCardCurrent, { borderColor: actTokens.color }],
                    act.isCompleted && styles.stationCardDone,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.stationTopRow}>
                    <View style={styles.stationTimeBadge}>
                      <Text style={[styles.stationTimeText, act.isCurrent && { color: actTokens.color }]}>
                        {act.startTime}
                      </Text>
                    </View>

                    <Text style={styles.stationDuration}>{act.durationMinutes} dk</Text>
                  </View>

                  <Text
                    style={[
                      styles.stationTitle,
                      act.isCompleted && styles.stationTitleDone,
                      act.isCurrent && styles.stationTitleCurrent,
                    ]}
                  >
                    {act.title}
                  </Text>

                  {act.targetMetric ? (
                    <View style={styles.stationMetricRow}>
                      <Ionicons
                        name="navigate-outline"
                        size={13}
                        color={act.isCurrent ? actTokens.color : mobileTheme.colors.textSecondary}
                      />
                      <Text style={styles.stationMetricText}>{act.targetMetric}</Text>
                    </View>
                  ) : null}

                  {/* Genişletilmiş Detaylar ve Butonlar */}
                  {isExpanded ? (
                    <View style={styles.expandedDetails}>
                      {act.notes ? <Text style={styles.expandedNotes}>{act.notes}</Text> : null}

                      <View style={styles.expandedBtnRow}>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => onToggleComplete(act.id)}
                          style={[styles.stationActionBtn, act.isCompleted && styles.stationActionBtnDone]}
                        >
                          <Ionicons
                            name={act.isCompleted ? "checkmark-circle" : "checkbox-outline"}
                            size={16}
                            color={act.isCompleted ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
                          />
                          <Text
                            style={[styles.stationActionBtnText, act.isCompleted && styles.stationActionBtnTextDone]}
                          >
                            {act.isCompleted ? "Geri Al" : "İstasyonu Tamamla"}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.md,
  },
  headerCard: {
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.sm,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    gap: 2,
  },
  routePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  routePillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  headerTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  progressCircle: {
    flexDirection: "row",
    alignItems: "baseline",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  progressCount: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.primary,
  },
  progressTotal: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  nextStationBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  nextStationText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
  nextStationName: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  metroTrackContainer: {
    paddingVertical: mobileTheme.spacing.xs,
  },
  stationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: mobileTheme.spacing.sm,
    position: "relative",
  },
  trackCol: {
    width: 52,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
    position: "relative",
  },
  continuousTrackLine: {
    position: "absolute",
    top: -mobileTheme.spacing.sm,
    bottom: -mobileTheme.spacing.sm,
    left: 24,
    width: 4,
    zIndex: 1,
  },
  continuousTrackLineStart: {
    top: "50%",
  },
  continuousTrackLineEnd: {
    bottom: "50%",
  },
  trackLineDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  trackLinePending: {
    backgroundColor: mobileTheme.colors.border,
  },
  stationNode: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 2.5,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  stationNodeDone: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  stationNodeCurrent: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    elevation: 4,
  },
  stationNodeTransfer: {
    borderColor: mobileTheme.colors.warning,
  },
  stationContentCol: {
    flex: 1,
    paddingLeft: mobileTheme.spacing.xs,
  },
  stationCard: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: mobileTheme.spacing.sm,
    gap: 4,
  },
  stationCardCurrent: {
    borderWidth: 1.5,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  stationCardDone: {
    opacity: 0.85,
  },
  stationTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stationTimeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.xs,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  stationTimeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  stationDuration: {
    marginLeft: "auto",
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  stationTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    marginTop: 2,
  },
  stationTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  stationTitleCurrent: {
    ...mobileTheme.type.heading,
  },
  stationMetricRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  stationMetricText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  expandedDetails: {
    marginTop: mobileTheme.spacing.xs,
    paddingTop: mobileTheme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    gap: 8,
  },
  expandedNotes: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  expandedBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stationActionBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: mobileTheme.spacing.sm,
  },
  stationActionBtnDone: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  stationActionBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.onPrimary,
  },
  stationActionBtnTextDone: {
    color: mobileTheme.colors.text,
  },
  pressed: {
    opacity: 0.8,
  },
}));
