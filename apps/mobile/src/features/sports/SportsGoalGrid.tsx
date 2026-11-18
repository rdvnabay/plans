import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { SPORTS_GOAL_ITEMS, type SportsGoalId } from "@/features/sports/sportsDiscoverCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type SportsGoalGridProps = {
  selectedGoal: SportsGoalId | null;
  onSelectGoal: (goal: SportsGoalId) => void;
};

/** "Hedefine göre keşfet" bölümü: 2×2 düzende hedef seçimiyle program listesini filtreler. */
export function SportsGoalGrid({ selectedGoal, onSelectGoal }: SportsGoalGridProps) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        Hedefine göre keşfet
      </Text>

      <View style={styles.grid}>
        {SPORTS_GOAL_ITEMS.map(goal => {
          const isSelected = selectedGoal === goal.id;

          return (
            <Pressable
              key={goal.id}
              accessibilityRole="button"
              accessibilityLabel={`${goal.title}, ${goal.description}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelectGoal(goal.id)}
              style={({ pressed }) => [styles.item, isSelected && styles.itemSelected, pressed && styles.itemPressed]}
            >
              <View style={styles.iconRow}>
                <Ionicons
                  name={goal.icon}
                  size={24}
                  color={isSelected ? mobileTheme.colors.success : mobileTheme.colors.text}
                />
              </View>
              <Text style={[styles.itemTitle, isSelected && styles.itemTitleSelected]}>{goal.title}</Text>
              <Text style={styles.itemDesc}>{goal.description}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  section: {
    gap: mobileTheme.spacing.md,
  },
  sectionTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: mobileTheme.spacing.md,
  },
  item: {
    width: "48%",
    minHeight: 92,
    paddingVertical: mobileTheme.spacing.sm,
    paddingHorizontal: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: "transparent",
    gap: mobileTheme.spacing.xs,
  },
  itemSelected: {
    backgroundColor: mobileTheme.colors.successSoft,
    borderColor: mobileTheme.colors.success,
  },
  itemPressed: {
    opacity: 0.78,
  },
  iconRow: {
    marginBottom: mobileTheme.spacing.xxs,
  },
  itemTitle: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  itemTitleSelected: {
    color: mobileTheme.colors.success,
  },
  itemDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
}));
