import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Switch, Text, View } from "react-native";
import { computePrayerCountdown, getPrayerScheduleItems } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { prayerScheduleActions, usePrayerTestSchedule } from "@/features/islam/prayerScheduleStore";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { PrayerScheduleEditorSheet } from "./PrayerScheduleEditorSheet";
import { PrayerScheduleList } from "./PrayerScheduleList";

/**
 * Namaz vakitlerini, sonraki vakte kalan süreyi ve akış için test amaçlı 5 vakit süre/saat çizelgesini gösterir.
 */
export function IslamPrayerCountdownCard() {
  const schedule = usePrayerTestSchedule();
  const now = useNow();
  const [editorOpen, setEditorOpen] = useState(false);

  const items = getPrayerScheduleItems(schedule);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const snapshot = computePrayerCountdown(items, nowMinutes);

  if (!snapshot) return null;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="sunny-outline" size={18} color={mobileTheme.colors.accentText} />
          </View>
          <View style={styles.titleCopy}>
            <Text style={styles.cardTitle}>{snapshot.current.name} Vakti</Text>
            <Text style={styles.cardSubtitle}>
              Sonraki: {snapshot.next.name} ({snapshot.next.time})
            </Text>
          </View>
        </View>

        <View style={styles.countdownPill}>
          <Ionicons name="time-outline" size={13} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.countdownValue}>{snapshot.remainingLabel} kaldı</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.timelineRow}>
          <Text style={styles.prayerEdgeText}>
            {snapshot.current.name} · {snapshot.windowStartClock}
          </Text>
          <Text style={styles.percentText}>%{snapshot.passedPercent} geçti</Text>
          <Text style={styles.prayerEdgeText}>
            {snapshot.next.name} · {snapshot.windowEndClock}
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${snapshot.passedPercent}%` }]} />
        </View>
      </View>

      <PrayerScheduleList items={items} activePrayerId={snapshot.current.id} />

      <View style={styles.footerRow}>
        <View style={styles.flowToggle}>
          <Switch
            accessibilityLabel="Namaz vakitlerini akışta göster"
            value={schedule.showInFlow}
            onValueChange={value => void prayerScheduleActions.setShowInFlow(value)}
            trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
            thumbColor={mobileTheme.colors.surface}
          />
          <Text style={styles.flowToggleText}>Akışta göster</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Test namaz saat ve sürelerini düzenle"
          onPress={() => setEditorOpen(true)}
          style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
        >
          <Ionicons name="create-outline" size={15} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.editBtnText}>Düzenle</Text>
        </Pressable>
      </View>

      <PrayerScheduleEditorSheet
        visible={editorOpen}
        schedule={schedule}
        onClose={() => setEditorOpen(false)}
        onSave={prayerScheduleActions.save}
      />
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: mobileTheme.spacing.md,
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  headerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.xs,
  },
  titleGroup: { flexDirection: "row", alignItems: "center", gap: mobileTheme.spacing.sm, flex: 1 },
  titleCopy: { flex: 1, gap: 2 },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { ...mobileTheme.type.subheading, color: mobileTheme.colors.text },
  cardSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  countdownPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  countdownValue: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  progressSection: { gap: 6 },
  timelineRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  prayerEdgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  percentText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 7,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: mobileTheme.radius.full, backgroundColor: mobileTheme.colors.accent },
  footerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
    paddingTop: mobileTheme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  flowToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    minHeight: mobileTheme.touchTarget.min,
  },
  flowToggleText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  editBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  editBtnText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  pressed: { opacity: 0.75 },
}));
