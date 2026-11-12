import { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { branches } from "./branches";
import {
  DEFAULT_SELECTED_BRANCHES,
  useSportsBranchPreferences,
  useUpdateSportsBranchPreferences,
} from "./sportsBranchPreferences";
import { mobileTheme, themedStyles } from "@/theme";

type BranchManageSheetProps = {
  visible: boolean;
  onClose: () => void;
};

/**
 * Kullanıcının ilgilendiği spor dallarını seçtiği alt panel.
 * Seçilen branşlar plan ekleme modalında ve hızlı kayıtlarda filtrelenerek gösterilir.
 */
export function BranchManageSheet({ visible, onClose }: BranchManageSheetProps) {
  const preferences = useSportsBranchPreferences();
  const update = useUpdateSportsBranchPreferences();
  const [selected, setSelected] = useState<string[]>(() => preferences.data ?? [...DEFAULT_SELECTED_BRANCHES]);

  useEffect(() => {
    if (visible && preferences.data) {
      setSelected(preferences.data);
    }
  }, [visible, preferences.data]);

  const toggleBranch = (name: string) => {
    setSelected(current =>
      current.includes(name) ? current.filter(item => item !== name) : [...current, name]
    );
  };

  const handleSave = () => {
    if (selected.length === 0) return;
    update.mutate(selected, {
      onSuccess: () => onClose(),
    });
  };

  return (
    <Sheet visible={visible} title="İlgilendiğim Spor Dalları" onClose={onClose}>
      <View style={styles.container}>
        <Text style={styles.subtitle}>
          Yalnızca seçtiğin spor dalları plan ekleme ve hızlı kayıt listelerinde görünür.
        </Text>
        <View style={styles.list}>
          {branches.map(branch => {
            const isSelected = selected.includes(branch.name);
            return (
              <Pressable
                key={branch.name}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={branch.name}
                accessibilityHint={isSelected ? "Seçimi kaldırır" : "İlgilendiğin sporlara ekler"}
                onPress={() => toggleBranch(branch.name)}
                style={({ pressed }) => [
                  styles.option,
                  isSelected && styles.optionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
                  <Ionicons
                    name={branch.icon}
                    size={22}
                    color={isSelected ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep}
                  />
                </View>
                <Text style={styles.name}>{branch.name}</Text>
                <Ionicons
                  name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                  size={24}
                  color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                />
              </Pressable>
            );
          })}
        </View>
        <View style={styles.footer}>
          <Button
            label={selected.length > 0 ? `Kaydet (${selected.length} branş)` : "En az bir spor dalı seç"}
            disabled={selected.length === 0 || update.isPending}
            loading={update.isPending}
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
  list: { gap: 8, paddingBottom: 8 },
  option: {
    minHeight: 52,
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
  optionSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  pressed: { opacity: 0.8 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBoxSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  name: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, flex: 1 },
  footer: { paddingTop: 4 },
}));
