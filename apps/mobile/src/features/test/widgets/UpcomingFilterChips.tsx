import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventCategory } from "../types";

export type AgendaViewMode = "timeline" | "grouped";

type FilterOption = {
  key: UpcomingEventCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  count: number;
};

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
  const options: FilterOption[] = [
    { key: "all", label: "Tümü", icon: "layers-outline", count: counts.all },
    { key: "bill", label: "Fatura", icon: "receipt-outline", count: counts.bill },
    { key: "exam", label: "Sınav", icon: "school-outline", count: counts.exam },
    { key: "homework", label: "Ödev", icon: "document-text-outline", count: counts.homework },
    { key: "calendar", label: "Takvim", icon: "calendar-outline", count: counts.calendar },
  ];

  const summaryText =
    counts.all === 0 ? "Bu kapsamda kayıt yok" : `${counts.pending} yaklaşan · ${counts.completed} tamamlandı`;

  return (
    <View style={styles.bridgeSection}>
      <View style={styles.chipsWrap}>
        {options.map(item => {
          const isActive = selected === item.key;
          return (
            <Pressable
              key={item.key}
              hitSlop={{ top: 2, bottom: 2 }}
              onPress={() => onSelect(item.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${item.label} filtresi, ${item.count} etkinlik`}
              style={({ pressed }) => [styles.chip, isActive && styles.chipActive, pressed && styles.pressed]}
            >
              <Ionicons
                name={item.icon}
                size={13}
                color={isActive ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{item.label}</Text>
              {item.count > 0 && (
                <View style={[styles.countBadge, isActive && styles.countBadgeActive]}>
                  <Text style={[styles.countText, isActive && styles.countTextActive]}>{item.count}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.contextBar}>
        {selectedDayLabel ? (
          <View style={styles.contextRow}>
            <View style={styles.dayFilterBadge}>
              <Ionicons name="calendar" size={12} color={mobileTheme.colors.primaryDeep} />
              <Text style={styles.dayFilterText}>
                {selectedDayLabel} · {counts.all} kayıt
              </Text>
            </View>
            <Pressable
              hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
              onPress={onClearSelectedDay}
              accessibilityRole="button"
              accessibilityLabel="Gün filtresini temizle ve tüm ayı göster"
              style={({ pressed }) => [styles.clearDayBtn, pressed && styles.pressed]}
            >
              <Text style={styles.clearDayBtnText}>Tüm Ay</Text>
              <Ionicons name="close-circle" size={14} color={mobileTheme.colors.primary} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.contextRow}>
            <Text style={styles.statusText} numberOfLines={1}>
              {summaryText}
            </Text>
            {counts.totalBillAmount > 0 && (
              <View style={styles.billAmountPill}>
                <Text style={styles.billAmountText}>{counts.totalBillAmount.toLocaleString("tr-TR")} ₺</Text>
              </View>
            )}
          </View>
        )}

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
                  size={15}
                  color={isSelected ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
                />
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  bridgeSection: {
    backgroundColor: mobileTheme.colors.background,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingTop: mobileTheme.spacing.xs,
    paddingBottom: mobileTheme.spacing.sm,
    gap: mobileTheme.spacing.sm,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  chipActive: { backgroundColor: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary },
  chipText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textSecondary },
  chipTextActive: { color: mobileTheme.colors.onPrimary },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  countBadgeActive: { backgroundColor: mobileTheme.colors.onPrimaryOverlay },
  countText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  countTextActive: { color: mobileTheme.colors.onPrimary },
  contextBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  contextRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.sm,
  },
  dayFilterBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  dayFilterText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  clearDayBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  clearDayBtnText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primary },
  statusText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  billAmountPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.accentSoft,
  },
  billAmountText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
    fontVariant: ["tabular-nums"],
  },
  viewSwitch: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    padding: 3,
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
  viewOptionSelected: { backgroundColor: mobileTheme.colors.primarySoft },
  pressed: { opacity: 0.75 },
}));
