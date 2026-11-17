import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventCategory } from "../types";

export type AgendaFilterOption = {
  key: UpcomingEventCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  count: number;
};

type UpcomingFilterSheetProps = {
  visible: boolean;
  selected: UpcomingEventCategory;
  options: readonly AgendaFilterOption[];
  pendingCount: number;
  completedCount: number;
  totalBillAmount: number;
  selectedDayLabel: string | null;
  onSelect: (category: UpcomingEventCategory) => void;
  onClearSelectedDay: () => void;
  onClose: () => void;
};

export function UpcomingFilterSheet({
  visible,
  selected,
  options,
  pendingCount,
  completedCount,
  totalBillAmount,
  selectedDayLabel,
  onSelect,
  onClearSelectedDay,
  onClose,
}: UpcomingFilterSheetProps) {
  const summaryParts =
    pendingCount + completedCount === 0
      ? ["Bu kapsamda kayıt yok"]
      : [`${pendingCount} yaklaşan`, `${completedCount} tamamlandı`];
  if (totalBillAmount > 0) {
    summaryParts.push(`${totalBillAmount.toLocaleString("tr-TR")} ₺ fatura`);
  }

  return (
    <Sheet visible={visible} title="Etkinlikleri filtrele" onClose={onClose}>
      <Text style={styles.summary}>{summaryParts.join(" · ")}</Text>

      <View style={styles.list}>
        {options.map(item => {
          const isSelected = selected === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => {
                onSelect(item.key);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${item.label}, ${item.count} etkinlik`}
              style={({ pressed }) => [
                styles.optionRow,
                isSelected && styles.optionRowSelected,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.optionLeft}>
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={isSelected ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
                />
                <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>{item.label}</Text>
              </View>

              <View style={styles.optionRight}>
                <View style={[styles.countPill, isSelected && styles.countPillSelected]}>
                  <Text style={[styles.countText, isSelected && styles.countTextSelected]}>{item.count}</Text>
                </View>
                {isSelected ? (
                  <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.primaryDeep} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      {selectedDayLabel ? (
        <Pressable
          onPress={() => {
            onClearSelectedDay();
            onClose();
          }}
          accessibilityRole="button"
          accessibilityLabel={`${selectedDayLabel} gün filtresini temizle ve tüm ayı göster`}
          style={({ pressed }) => [styles.clearDayRow, pressed && styles.pressed]}
        >
          <Ionicons name="calendar-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.clearDayText}>{selectedDayLabel} gün filtresini kaldır (Tüm Ay)</Text>
        </Pressable>
      ) : null}
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  summary: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  list: {
    gap: mobileTheme.spacing.sm,
  },
  optionRow: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  optionRowSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  optionLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  optionLabel: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    flexShrink: 1,
  },
  optionLabelSelected: {
    color: mobileTheme.colors.primaryDeep,
  },
  optionRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  countPill: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  countPillSelected: {
    backgroundColor: mobileTheme.colors.surface,
  },
  countText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  countTextSelected: {
    color: mobileTheme.colors.primaryDeep,
  },
  clearDayRow: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.sm,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  clearDayText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primaryDeep,
    flexShrink: 1,
  },
  pressed: { opacity: 0.75 },
}));
