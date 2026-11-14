import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { mobileTheme, themedStyles } from "@/theme";
import { BentoArenaPrototype } from "./BentoArenaPrototype";
import { BranchPlanGoalSheet } from "./BranchPlanGoalSheet";
import { BranchSelectSheet } from "./BranchSelectSheet";
import { BranchStudioPrototype } from "./BranchStudioPrototype";
import { CoachCompassPrototype } from "./CoachCompassPrototype";
import { StepTowersPrototype } from "./StepTowersPrototype";
import {
  buildInitialBranchConfigs,
  SPORTS_PROTOTYPE_SPECS,
  WEEKDAY_FULL_LABELS,
  WEEKDAY_SHORT_LABELS,
  type BranchProgramGoal,
  type SportsPrototypeId,
} from "./types";
import { WeeklyMatrixPrototype } from "./WeeklyMatrixPrototype";

export function Test2Screen() {
  const [activePrototype, setActivePrototype] = useState<SportsPrototypeId>("compass");
  const [branchConfigs, setBranchConfigs] = useState<BranchProgramGoal[]>(() => buildInitialBranchConfigs());
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(2);
  const [branchSelectorOpen, setBranchSelectorOpen] = useState<boolean>(false);
  const [editingBranchName, setEditingBranchName] = useState<string | null>(null);

  const currentSpec = useMemo(
    () => SPORTS_PROTOTYPE_SPECS.find(item => item.id === activePrototype) ?? SPORTS_PROTOTYPE_SPECS[0],
    [activePrototype]
  );

  const activeBranches = useMemo(() => branchConfigs.filter(item => item.selected), [branchConfigs]);

  const editingConfig = useMemo(
    () => (editingBranchName ? (branchConfigs.find(item => item.branch === editingBranchName) ?? null) : null),
    [branchConfigs, editingBranchName]
  );

  const handleSaveSelectedBranches = (selectedNames: readonly string[]) => {
    setBranchConfigs(prev =>
      prev.map(item => ({
        ...item,
        selected: selectedNames.includes(item.branch),
      }))
    );
  };

  const handleSaveBranchPlanGoal = (
    branchName: string,
    updates: {
      weekdays: number[];
      sessionMinutes: number;
      weeklyGoalMinutes: number;
      weeklyDistanceGoalKm: number | null;
    }
  ) => {
    setBranchConfigs(prev =>
      prev.map(item => (item.branch === branchName ? { ...item, selected: true, ...updates } : item))
    );
  };

  const handleRemoveBranch = (branchName: string) => {
    setBranchConfigs(prev => {
      const currentSelectedCount = prev.filter(item => item.selected).length;
      if (currentSelectedCount <= 1) return prev;
      return prev.map(item => (item.branch === branchName ? { ...item, selected: false } : item));
    });
  };

  const handleToggleTodaySession = (branchName: string, dayIndex = selectedDayIndex) => {
    setBranchConfigs(prev =>
      prev.map(item => {
        if (item.branch !== branchName) return item;
        const alreadyDone = item.completedWeekdays.includes(dayIndex);
        const nextCompletedDays = alreadyDone
          ? item.completedWeekdays.filter(d => d !== dayIndex)
          : [...item.completedWeekdays, dayIndex].sort((a, b) => a - b);
        const deltaMinutes = alreadyDone ? -item.sessionMinutes : item.sessionMinutes;
        const nextMinutes = Math.max(0, item.completedMinutes + deltaMinutes);
        AccessibilityInfo.announceForAccessibility(
          alreadyDone
            ? `${branchName} antrenmanı geri alındı.`
            : `${branchName} antrenmanı tamamlandı: ${item.sessionMinutes} dakika eklendi.`
        );
        return {
          ...item,
          completedWeekdays: nextCompletedDays,
          completedMinutes: nextMinutes,
        };
      })
    );
  };

  const handleQuickToggleWeekday = (branchName: string, dayIndex: number) => {
    setBranchConfigs(prev =>
      prev.map(item => {
        if (item.branch !== branchName) return item;
        const exists = item.weekdays.includes(dayIndex);
        if (exists && item.weekdays.length <= 1) return item;
        const nextWeekdays = exists
          ? item.weekdays.filter(d => d !== dayIndex)
          : [...item.weekdays, dayIndex].sort((a, b) => a - b);
        return {
          ...item,
          weekdays: nextWeekdays,
          weeklyGoalMinutes: nextWeekdays.length * item.sessionMinutes,
        };
      })
    );
  };

  const sharedProps = {
    activeBranches,
    allBranches: branchConfigs,
    selectedDayIndex,
    onSelectDay: setSelectedDayIndex,
    onOpenBranchSelector: () => setBranchSelectorOpen(true),
    onOpenPlanGoalModal: (branchName: string) => setEditingBranchName(branchName),
    onToggleTodaySession: handleToggleTodaySession,
    onQuickToggleWeekday: handleQuickToggleWeekday,
  };

  return (
    <Screen>
      <View style={styles.rootStack}>
        <ScreenHeader
          title="Spor · Özet Prototipleri"
          subtitle="Spor dalı seçimi, haftalık program ve hedef odaklı 5 arayüz kurgusu"
        />

        {/* 1. Üst Kontrol Kartı: 5 Konsept Geçişi ve Hızlı Spor Dalı / Gün Yönetimi */}
        <Card style={styles.controlCard}>
          <View style={styles.sectionLabelRow}>
            <Ionicons name="layers-outline" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.sectionLabelText}>YERLEŞİM ALTERNATİFLERİ (5 KONSEPT)</Text>
          </View>

          <View style={styles.chipWrap}>
            {SPORTS_PROTOTYPE_SPECS.map(spec => (
              <Chip
                key={spec.id}
                label={spec.shortLabel}
                selected={spec.id === activePrototype}
                onPress={() => setActivePrototype(spec.id)}
              />
            ))}
          </View>

          <View style={styles.specBox}>
            <Text style={styles.specTitle}>{currentSpec.title}</Text>
            <Text style={styles.questionText}>Kullanıcı Sorusu: “{currentSpec.userQuestion}”</Text>
            <Text style={styles.principleText}>{currentSpec.uxPrinciple}</Text>
          </View>

          <View style={styles.quickBarSection}>
            <View style={styles.quickBarHeader}>
              <Text style={styles.quickBarTitle}>
                AKTİF GÜN: {(WEEKDAY_FULL_LABELS[selectedDayIndex] ?? "Çarşamba").toUpperCase()}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="İlgilendiğim spor dallarını seç veya değiştir"
                onPress={() => setBranchSelectorOpen(true)}
                style={({ pressed }) => [styles.manageBranchesBtn, pressed && styles.pressed]}
              >
                <Ionicons name="fitness-outline" size={16} color={mobileTheme.colors.primary} />
                <Text style={styles.manageBranchesText}>Spor Dallarını Seç ({activeBranches.length}/10)</Text>
              </Pressable>
            </View>

            <View style={styles.chipWrap}>
              {WEEKDAY_SHORT_LABELS.map((shortDay, idx) => (
                <Chip
                  key={shortDay}
                  label={shortDay}
                  selected={selectedDayIndex === idx}
                  onPress={() => setSelectedDayIndex(idx)}
                />
              ))}
            </View>
          </View>
        </Card>

        {/* 2. Aktif Spor Özet Prototip Sahnesi */}
        {activePrototype === "compass" ? (
          <CoachCompassPrototype {...sharedProps} />
        ) : activePrototype === "matrix" ? (
          <WeeklyMatrixPrototype {...sharedProps} />
        ) : activePrototype === "bento" ? (
          <BentoArenaPrototype {...sharedProps} />
        ) : activePrototype === "towers" ? (
          <StepTowersPrototype {...sharedProps} />
        ) : (
          <BranchStudioPrototype {...sharedProps} />
        )}

        {/* 3. İlgilenilen Spor Dalları Seçim Paneli */}
        <BranchSelectSheet
          visible={branchSelectorOpen}
          branches={branchConfigs}
          onSaveSelection={handleSaveSelectedBranches}
          onClose={() => setBranchSelectorOpen(false)}
        />

        {/* 4. Seçili Spor Dalı Haftalık Program & Hedef Koyma Paneli */}
        <BranchPlanGoalSheet
          config={editingConfig}
          canRemove={activeBranches.length > 1}
          onSave={handleSaveBranchPlanGoal}
          onRemoveBranch={handleRemoveBranch}
          onClose={() => setEditingBranchName(null)}
        />
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  rootStack: { gap: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.xl },
  controlCard: { gap: 12 },
  sectionLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  sectionLabelText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    letterSpacing: 0.4,
  },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  specBox: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  specTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  questionText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  principleText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  quickBarSection: {
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  quickBarHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  quickBarTitle: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  manageBranchesBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  manageBranchesText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  pressed: { opacity: 0.8 },
}));
