import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventCategory } from "../types";

type FilterOption = {
  key: UpcomingEventCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  count: number;
};

type UpcomingFilterChipsProps = {
  selected: UpcomingEventCategory;
  onSelect: (category: UpcomingEventCategory) => void;
  counts: {
    all: number;
    bill: number;
    homework: number;
    exam: number;
    calendar: number;
  };
};

export function UpcomingFilterChips({ selected, onSelect, counts }: UpcomingFilterChipsProps) {
  const options: FilterOption[] = [
    { key: "all", label: "Tümü", icon: "layers-outline", count: counts.all },
    { key: "bill", label: "Fatura", icon: "receipt-outline", count: counts.bill },
    { key: "homework", label: "Ödev", icon: "document-text-outline", count: counts.homework },
    { key: "exam", label: "Sınav", icon: "school-outline", count: counts.exam },
    { key: "calendar", label: "Takvim", icon: "calendar-outline", count: counts.calendar },
  ];

  return (
    <View style={styles.container}>
      {options.map(item => {
        const isActive = selected === item.key;
        return (
          <TouchableOpacity
            key={item.key}
            activeOpacity={0.7}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onSelect(item.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`${item.label} filtresi, ${item.count} etkinlik`}
          >
            <Ionicons
              name={item.icon}
              size={14}
              color={isActive ? mobileTheme.colors.onPrimary : mobileTheme.colors.textMuted}
            />
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{item.label}</Text>
            {item.count > 0 && (
              <View style={[styles.countBadge, isActive && styles.countBadgeActive]}>
                <Text style={[styles.countText, isActive && styles.countTextActive]}>{item.count}</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xxs,
    marginBottom: mobileTheme.spacing.md,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  chipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  chipText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
  },
  chipTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  countBadgeActive: {
    backgroundColor: mobileTheme.colors.onPrimaryOverlay,
  },
  countText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  countTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
}));
