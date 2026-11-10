import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import {
  COURSE_FOCUS_PRESETS,
  createCourseFocusTimer,
  formatCountdown,
  getCourseFocusTimerView,
  skipCourseFocusPhase,
  toggleCourseFocusPause,
  type CourseFocusCyclePreset,
  type FocusPhase,
} from "@personalhub/shared";
import { Sheet } from "@/components/ui/Sheet";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";

export type StudyActivityKind = "course" | "book" | "exam";

interface CourseFocusModalProps {
  visible: boolean;
  initialTitle: string;
  initialSubtitle: string;
  initialActivityKind?: StudyActivityKind;
  initialFocusMinutes?: number;
  initialBreakMinutes?: number;
  onClose: () => void;
}

const ACTIVITY_TABS: readonly { key: StudyActivityKind; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "course", label: "Ders Takibi", icon: "school-outline" },
  { key: "book", label: "Kitap Okuma", icon: "book-outline" },
  { key: "exam", label: "Sınav Çalışma", icon: "create-outline" },
];

export function CourseFocusModal({
  visible,
  initialTitle,
  initialSubtitle,
  initialActivityKind = "course",
  initialFocusMinutes = 40,
  initialBreakMinutes = 10,
  onClose,
}: CourseFocusModalProps) {
  const now = useNow(1000);
  const nowMs = now.getTime();
  const [activityKind, setActivityKind] = useState<StudyActivityKind>(initialActivityKind);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(COURSE_FOCUS_PRESETS[0].id);
  const [timerState, setTimerState] = useState(() =>
    createCourseFocusTimer(initialFocusMinutes, initialBreakMinutes, 4, Date.now())
  );

  const view = getCourseFocusTimerView(timerState, nowMs);
  const previousPhaseRef = useRef<FocusPhase>(view.phase);

  useEffect(() => {
    if (previousPhaseRef.current !== view.phase) {
      previousPhaseRef.current = view.phase;
      AccessibilityInfo.announceForAccessibility(
        view.phase === "break" ? "Odak süresi tamamlandı, dinlenme zamanı başladı." : "Yeni odak turu başladı."
      );
    }
  }, [view.phase]);

  const applyPreset = (preset: CourseFocusCyclePreset) => {
    setSelectedPresetId(preset.id);
    setTimerState(createCourseFocusTimer(preset.focusMinutes, preset.breakMinutes, preset.cyclesTarget, nowMs));
  };

  return (
    <Sheet visible={visible} title={initialTitle} onClose={onClose}>
      <Text style={styles.subtitle}>{initialSubtitle}</Text>

      <View style={styles.activityRow}>
        {ACTIVITY_TABS.map(tab => {
          const active = activityKind === tab.key;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.label}
              onPress={() => setActivityKind(tab.key)}
              style={[styles.activityChip, active && styles.activityChipActive]}
            >
              <Ionicons
                name={tab.icon}
                size={16}
                color={active ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.activityChipText, active && styles.activityChipTextActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.timerDialCard, view.phase === "break" && styles.timerDialCardBreak]}>
        <View style={styles.phaseBadge}>
          <View
            style={[
              styles.phaseDot,
              { backgroundColor: view.phase === "focus" ? mobileTheme.colors.primary : mobileTheme.colors.success },
            ]}
          />
          <Text style={styles.phaseBadgeText}>
            {view.phase === "focus" ? "Odaklanma Zamanı" : "Teneffüs / Dinlenme Zamanı"}
          </Text>
        </View>

        <Text style={styles.countdownText}>{formatCountdown(view.remainingSeconds)}</Text>

        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${view.progressPercent}%`,
                backgroundColor: view.phase === "focus" ? mobileTheme.colors.primary : mobileTheme.colors.success,
              },
            ]}
          />
        </View>

        <View style={styles.cycleRow}>
          {Array.from({ length: timerState.cyclesTarget }, (_, idx) => {
            const step = idx + 1;
            const isDone = step < view.currentCycle;
            const isCurrent = step === view.currentCycle;
            return (
              <View
                key={step}
                style={[styles.cyclePip, isDone && styles.cyclePipDone, isCurrent && styles.cyclePipCurrent]}
              >
                <Text
                  style={[
                    styles.cyclePipText,
                    isDone && styles.cyclePipTextDone,
                    isCurrent && styles.cyclePipTextCurrent,
                  ]}
                >
                  {step}. Tur
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.presetSection}>
        <Text style={styles.sectionLabel}>Ritim Şablonu Seç</Text>
        <View style={styles.presetList}>
          {COURSE_FOCUS_PRESETS.map(preset => {
            const active = selectedPresetId === preset.id;
            return (
              <Pressable
                key={preset.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={preset.label}
                onPress={() => applyPreset(preset)}
                style={[styles.presetCard, active && styles.presetCardActive]}
              >
                <View style={styles.presetCardLeft}>
                  <Ionicons
                    name={active ? "radio-button-on" : "radio-button-off"}
                    size={18}
                    color={active ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                  />
                  <View>
                    <Text style={[styles.presetTitle, active && styles.presetTitleActive]}>{preset.label}</Text>
                    <Text style={styles.presetDesc}>{preset.subtitle}</Text>
                  </View>
                </View>
                <View style={styles.presetBadge}>
                  <Text style={styles.presetBadgeText}>{preset.cyclesTarget} Tur</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.controlsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={view.paused ? "Devam et" : "Duraklat"}
          onPress={() => setTimerState(prev => toggleCourseFocusPause(prev, nowMs))}
          style={styles.primaryControlBtn}
        >
          <Ionicons name={view.paused ? "play" : "pause"} size={18} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.primaryControlText}>{view.paused ? "Devam Et" : "Duraklat"}</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={view.phase === "focus" ? "Molaya geç" : "Tekrar çalışmaya başla"}
          onPress={() => setTimerState(prev => skipCourseFocusPhase(prev, nowMs))}
          style={styles.secondaryControlBtn}
        >
          <Ionicons name="play-skip-forward-outline" size={18} color={mobileTheme.colors.primary} />
          <Text style={styles.secondaryControlText}>{view.phase === "focus" ? "Molaya Geç" : "Tekrar Başla"}</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  activityRow: { flexDirection: "row", gap: 8 },
  activityChip: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  activityChipActive: { backgroundColor: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary },
  activityChipText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  activityChipTextActive: { color: mobileTheme.colors.onPrimary },
  timerDialCard: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    padding: 18,
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
  },
  timerDialCardBreak: { borderColor: mobileTheme.colors.success, backgroundColor: mobileTheme.colors.surfaceRaised },
  phaseBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  phaseDot: { width: 8, height: 8, borderRadius: 4 },
  phaseBadgeText: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.text },
  countdownText: {
    ...mobileTheme.type.display,
    fontSize: 44,
    lineHeight: 50,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  progressBarTrack: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  progressBarFill: { height: "100%", borderRadius: 4 },
  cycleRow: { flexDirection: "row", gap: 8, width: "100%" },
  cyclePip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  cyclePipDone: { backgroundColor: mobileTheme.colors.primarySoft, borderColor: mobileTheme.colors.primary },
  cyclePipCurrent: { backgroundColor: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary },
  cyclePipText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textMuted },
  cyclePipTextDone: { color: mobileTheme.colors.text },
  cyclePipTextCurrent: { color: mobileTheme.colors.onPrimary },
  presetSection: { gap: 8 },
  sectionLabel: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.textMuted },
  presetList: { gap: 8 },
  presetCard: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  presetCardActive: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  presetCardLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  presetTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  presetTitleActive: { color: mobileTheme.colors.primary },
  presetDesc: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  presetBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  presetBadgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  controlsRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  primaryControlBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primary,
  },
  primaryControlText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary },
  secondaryControlBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  secondaryControlText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.primary },
}));
