import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

export type CalendarDomain = "all" | "exam" | "sports" | "books" | "work";

type CalendarCategoryFilterCardProps = {
  selectedDomain: CalendarDomain;
  onSelectDomain: (domain: CalendarDomain) => void;
};

const CATEGORIES: { id: CalendarDomain; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "all", label: "Tümü", icon: "layers-outline" },
  { id: "exam", label: "Sınav", icon: "school-outline" },
  { id: "sports", label: "Spor", icon: "fitness-outline" },
  { id: "books", label: "Kitap", icon: "book-outline" },
  { id: "work", label: "Çalışma", icon: "briefcase-outline" },
];

export function CalendarCategoryFilterCard({ selectedDomain, onSelectDomain }: CalendarCategoryFilterCardProps) {
  return (
    <View style={styles.container}>
      {CATEGORIES.map(cat => {
        const isSelected = selectedDomain === cat.id;

        return (
          <Pressable
            key={cat.id}
            onPress={() => onSelectDomain(cat.id)}
            style={[styles.pill, isSelected && styles.pillActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${cat.label} filtresi`}
          >
            <Ionicons
              name={cat.icon}
              size={14}
              color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
            />
            <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>{cat.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: "transparent",
  },
  pillActive: {
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.primary,
  },
  pillText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  pillTextActive: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
}));
