import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

type StoreSearchFilterBarProps = {
  query: string;
  onChangeQuery: (value: string) => void;
  onFilterPress: () => void;
};

/** Arama kutusu ve seviye filtrelerine kaydıran "Filtrele" düğmesi satırı. */
export function StoreSearchFilterBar({ query, onChangeQuery, onFilterPress }: StoreSearchFilterBarProps) {
  return (
    <View style={styles.row}>
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={mobileTheme.colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder="Hedef, alışkanlık veya program ara..."
          placeholderTextColor={mobileTheme.colors.textMuted}
          accessibilityLabel="Program veya alışkanlık ara"
          returnKeyType="search"
          autoCorrect={false}
          style={styles.input}
        />
        {query ? (
          <IconButton icon="close-circle" label="Aramayı temizle" variant="plain" onPress={() => onChangeQuery("")} />
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Seviye filtrelerine git"
        onPress={onFilterPress}
        style={({ pressed }) => [styles.filterButton, pressed && styles.pressed]}
      >
        <Ionicons name="options-outline" size={18} color={mobileTheme.colors.textSecondary} />
        <Text style={styles.filterText}>Filtrele</Text>
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xxs,
  },
  searchWrap: {
    flex: 1,
    minWidth: 180,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingLeft: mobileTheme.spacing.md,
    paddingRight: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  input: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    paddingVertical: mobileTheme.spacing.sm,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  filterButton: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs + mobileTheme.spacing.xxs,
    paddingHorizontal: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  filterText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  pressed: {
    opacity: 0.8,
  },
}));
