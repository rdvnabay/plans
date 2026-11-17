import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventCategory } from "../types";
import { UpcomingFilterSheet, type AgendaFilterOption } from "./UpcomingFilterSheet";

export type AgendaViewMode = "timeline" | "grouped";

const VIEW_OPTIONS: readonly {
  value: AgendaViewMode;
  ariaLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "timeline", ariaLabel: "Zaman akışı görünümü", icon: "time-outline" },
  { value: "grouped", ariaLabel: "Alanlara göre görünüm", icon: "grid-outline" },
];

type UpcomingFilterChipsProps = {
  selected: UpcomingEventCategory;
  onSelect: (category: UpcomingEventCategory) => void;
  counts: {
    all: number;
    bill: number;
    homework: number;
    exam: number;
    calendar: number;
    pending: number;
    completed: number;
    totalBillAmount: number;
  };
  viewMode: AgendaViewMode;
  onChangeViewMode: (mode: AgendaViewMode) => void;
  selectedDayLabel: string | null;
  onClearSelectedDay: () => void;
};

export function UpcomingFilterChips({
  selected,
  onSelect,
  counts,
  viewMode,
  onChangeViewMode,
  selectedDayLabel,
  onClearSelectedDay,
}: UpcomingFilterChipsProps) {
  const [sheetVisible, setSheetVisible] = useState(false);

  const options: AgendaFilterOption[] = [
    { key: "all", label: "Tümü", icon: "layers-outline", count: counts.all },
    { key: "bill", label: "Fatura", icon: "receipt-outline", count: counts.bill },
    { key: "exam", label: "Sınav", icon: "school-outline", count: counts.exam },
    { key: "homework", label: "Ödev", icon: "document-text-outline", count: counts.homework },
    { key: "calendar", label: "Takvim", icon: "calendar-outline", count: counts.calendar },
  ];

  const activeOption = options.find(item => item.key === selected) ?? options[0];
  const isFiltered = selected !== "all";

  return (
    <View style={styles.bridgeSection}>
      <View style={styles.toolbar}>
        <View style={styles.leftControls}>
          <Pressable
            hitSlop={{ top: 2, bottom: 2 }}
            onPress={() => setSheetVisible(true)}
            accessibilityRole="button"
            accessibilityState={{ expanded: sheetVisible }}
            accessibilityLabel={`Kategori filtresi: ${activeOption.label}, ${activeOption.count} etkinlik. Değiştirmek için dokun`}
            style={({ pressed }) => [
              styles.filterTrigger,
              isFiltered && styles.filterTriggerActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={activeOption.icon}
              size={14}
              color={isFiltered ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
            />
            <Text style={[styles.filterTriggerText, isFiltered && styles.filterTriggerTextActive]}>
              {activeOption.label} ({activeOption.count})
            </Text>
            <Ionicons
              name="chevron-down"
              size={14}
              color={isFiltered ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
            />
          </Pressable>

          {isFiltered ? (
            <Pressable
              hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
              onPress={() => onSelect("all")}
              accessibilityRole="button"
              accessibilityLabel="Kategori filtresini temizle ve tümünü göster"
              style={({ pressed }) => [styles.clearFilterBtn, pressed && styles.pressed]}
            >
              <Ionicons name="close" size={16} color={mobileTheme.colors.textSecondary} />
            </Pressable>
          ) : null}

          {selectedDayLabel ? (
            <Pressable
              hitSlop={{ top: 2, bottom: 2 }}
              onPress={onClearSelectedDay}
              accessibilityRole="button"
              accessibilityLabel={`${selectedDayLabel} gün filtresini temizle ve tüm ayı göster`}
              style={({ pressed }) => [styles.dayChip, pressed && styles.pressed]}
            >
              <Text style={styles.dayChipText}>{selectedDayLabel}</Text>
              <Ionicons name="close-circle" size={15} color={mobileTheme.colors.primaryDeep} />
            </Pressable>
          ) : null}
        </View>

        <View accessibilityRole="tablist" style={styles.viewSwitch}>
          {VIEW_OPTIONS.map(option => {
            const isSelected = option.value === viewMode;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="tab"
                accessibilityLabel={option.ariaLabel}
                accessibilityState={{ selected: isSelected }}
                hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
                onPress={() => onChangeViewMode(option.value)}
                style={({ pressed }) => [
                  styles.viewOption,
                  isSelected && styles.viewOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={option.icon}
                  size={16}
                  color={isSelected ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <UpcomingFilterSheet
        visible={sheetVisible}
        selected={selected}
        options={options}
        pendingCount={counts.pending}
        completedCount={counts.completed}
        totalBillAmount={counts.totalBillAmount}
        selectedDayLabel={selectedDayLabel}
        onSelect={onSelect}
        onClearSelectedDay={onClearSelectedDay}
        onClose={() => setSheetVisible(false)}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  bridgeSection: {
    backgroundColor: mobileTheme.colors.background,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingTop: mobileTheme.spacing.xs,
    paddingBottom: mobileTheme.spacing.sm,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  leftControls: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  filterTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs + mobileTheme.spacing.xxs,
    minHeight: 44,
    maxWidth: "100%",
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  filterTriggerActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  filterTriggerText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
    flexShrink: 1,
  },
  filterTriggerTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  clearFilterBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  dayChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    minHeight: 44,
    maxWidth: "100%",
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  dayChipText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
    flexShrink: 1,
  },
  viewSwitch: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    padding: mobileTheme.spacing.xxs + 1,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  viewOption: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
  },
  viewOptionSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  pressed: { opacity: 0.75 },
}));
