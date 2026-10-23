import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  /** Dokunulamaz; ekran okuyucuya devre dışı olarak bildirilir. */
  disabled?: boolean;
};

export function Chip({ label, selected = false, onPress, icon, disabled = false }: ChipProps) {
  const color = selected ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={{ top: 4, bottom: 4 }}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon ? <Ionicons name={icon} size={16} color={color} /> : null}
      {/* MIUI/HyperOS gibi farklı sistem fontlu Android cihazlarda varsayılan "highQuality" kırma stratejisi
          metni dar ölçüp son kelimeyi alt satıra atıyor ("Temel Matematik" → "Temel"); "simple" tek satırda tutar. */}
      <Text textBreakStrategy="simple" style={[styles.label, styles.noShrink, { color }]}>
        {label}
      </Text>
    </Pressable>
  );
}

type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};

/** 2–4 seçenekli bölümlü seçim (ör. "Plana ekle / Kayıt gir"). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  disabled = false,
}: SegmentedControlProps<T>) {
  return (
    <View accessibilityRole="tablist" style={styles.segmented}>
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && styles.segmentSelected, disabled && styles.disabled]}
          >
            <Text
              textBreakStrategy="simple"
              numberOfLines={1}
              style={[styles.segmentText, selected && styles.segmentTextSelected]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type IconSegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string; icon: keyof typeof Ionicons.glyphMap }[];
  value: T;
  onChange: (value: T) => void;
};

/** Yalnız ikonlu, kompakt bölümlü seçim (ör. görünüm değiştirici); etiket ekran okuyucuya gider. */
export function IconSegmentedControl<T extends string>({ options, value, onChange }: IconSegmentedControlProps<T>) {
  return (
    <View accessibilityRole="tablist" style={styles.iconSegmented}>
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.iconSegment, selected && styles.segmentSelected]}
          >
            <Ionicons
              name={option.icon}
              size={20}
              color={selected ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  chip: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  selected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  label: { ...mobileTheme.type.label },
  noShrink: { flexShrink: 0 },
  segmented: {
    flexDirection: "row",
    padding: 4,
    gap: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderRadius: mobileTheme.radius.full,
  },
  iconSegmented: {
    flexDirection: "row",
    padding: 2,
    gap: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  iconSegment: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.full,
  },
  segmentSelected: { backgroundColor: mobileTheme.colors.surface, ...mobileTheme.shadow.card },
  segmentText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  segmentTextSelected: { color: mobileTheme.colors.text },
}));
