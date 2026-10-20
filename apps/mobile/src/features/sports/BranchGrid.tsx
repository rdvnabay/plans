import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { branches } from "@/features/sports/branches";
import { mobileTheme, themedStyles } from "@/theme";

/** Branş seçimi: satır başına 4 ikonlu döşeme (tek seçim). */
export function BranchGrid({ value, onChange }: { value: string; onChange: (branch: string) => void }) {
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Branş">
      {branches.map(item => {
        const selected = item.name === value;
        return (
          <Pressable
            key={item.name}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={item.name}
            onPress={() => onChange(item.name)}
            style={({ pressed }) => [styles.tile, selected && styles.tileSelected, pressed && styles.pressed]}
          >
            <Ionicons
              name={item.icon}
              size={24}
              color={selected ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep}
            />
            <Text numberOfLines={2} style={[styles.label, selected && styles.labelSelected]}>
              {item.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tile: {
    width: "23%",
    flexGrow: 1,
    minHeight: 76,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  tileSelected: { backgroundColor: mobileTheme.colors.primaryDeep, borderColor: mobileTheme.colors.primaryDeep },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.text, textAlign: "center" },
  labelSelected: { color: mobileTheme.colors.onPrimary },
  pressed: { opacity: 0.8 },
}));
