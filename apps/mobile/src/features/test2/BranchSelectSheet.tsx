import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import { describeWeekdaysShort, resolveBranchToneColor, SYSTEM_SPORT_BRANCHES, type BranchProgramGoal } from "./types";

type BranchSelectSheetProps = {
  visible: boolean;
  branches: readonly BranchProgramGoal[];
  onSaveSelection: (selectedNames: readonly string[]) => void;
  onClose: () => void;
};

/**
 * Sistemde tanımlı 10 spor dalından kullanıcının ilgilendiklerini ve
 * programına dahil edeceği dalları seçip sonradan değiştirebildiği alt panel.
 */
export function BranchSelectSheet({ visible, branches, onSaveSelection, onClose }: BranchSelectSheetProps) {
  const [draft, setDraft] = useState<string[] | null>(null);
  const currentSelected = branches.filter(item => item.selected).map(item => item.branch);
  const selectedNames = draft ?? currentSelected;

  const handleClose = () => {
    setDraft(null);
    onClose();
  };

  const toggleBranch = (name: string) => {
    setDraft(prev => {
      const base = prev ?? currentSelected;
      return base.includes(name) ? base.filter(item => item !== name) : [...base, name];
    });
  };

  const handleSave = () => {
    if (selectedNames.length === 0) return;
    AccessibilityInfo.announceForAccessibility(
      `İlgilenilen spor dalları güncellendi: ${selectedNames.length} spor dalı seçili.`
    );
    onSaveSelection(selectedNames);
    handleClose();
  };

  return (
    <Sheet visible={visible} title="İlgilendiğim Spor Dalları" onClose={handleClose}>
      <View style={styles.container}>
        <Text style={styles.subtitle}>
          Sistemdeki 10 spor dalından ilgilendiklerini seç. Seçtiğin dallar özet sayfasına eklenir ve her biri için
          haftalık program ve hedef tanımlayabilirsin.
        </Text>

        <View style={styles.list}>
          {SYSTEM_SPORT_BRANCHES.map(spec => {
            const isSelected = selectedNames.includes(spec.name);
            const existing = branches.find(item => item.branch === spec.name);
            const toneColor = resolveBranchToneColor(spec.tone);

            return (
              <Pressable
                key={spec.name}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`${spec.name}, ${spec.category}`}
                accessibilityHint={isSelected ? "Programından çıkarır" : "İlgilendiğin spor dallarına dahil eder"}
                onPress={() => toggleBranch(spec.name)}
                style={({ pressed }) => [
                  styles.optionRow,
                  isSelected && styles.optionRowSelected,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: isSelected ? mobileTheme.colors.primary : mobileTheme.colors.surfaceRaised },
                  ]}
                >
                  <Ionicons name={spec.icon} size={22} color={isSelected ? mobileTheme.colors.onPrimary : toneColor} />
                </View>

                <View style={styles.infoCol}>
                  <Text style={styles.branchName}>{spec.name}</Text>
                  <Text style={styles.branchMeta}>
                    {isSelected && existing
                      ? `${describeWeekdaysShort(existing.weekdays)} · Hedef ${existing.weeklyGoalMinutes} dk/hf`
                      : `${spec.category} · Önerilen ${spec.defaultWeeklyGoalMinutes} dk/hf`}
                  </Text>
                </View>

                <Ionicons
                  name={isSelected ? "checkmark-circle" : "add-circle-outline"}
                  size={24}
                  color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.footer}>
          <Button
            label={
              selectedNames.length > 0
                ? `Dalları Güncelle (${selectedNames.length} Dal Seçili)`
                : "En az 1 spor dalı seçin"
            }
            disabled={selectedNames.length === 0}
            onPress={handleSave}
          />
        </View>
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 14 },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  list: { gap: 8 },
  optionRow: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  optionRowSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  pressed: { opacity: 0.8 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCol: { flex: 1, gap: 2 },
  branchName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  branchMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  footer: { paddingTop: 4 },
}));
