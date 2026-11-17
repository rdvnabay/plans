import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StoreSectionHeader } from "@/features/store/StoreSectionHeader";
import { resolveStoreTone, STORE_CATEGORIES, type StoreCategoryId } from "@/features/store/storeCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type StoreCategoryGridProps = {
  selectedCategory: StoreCategoryId | null;
  onSelectCategory: (category: StoreCategoryId) => void;
  onShowAll: () => void;
};

/** 6 yaşam alanı kategorisi; 2 sütunlu esnek ızgara olarak %200 yazı ölçeğinde taşmadan dizilir. */
export function StoreCategoryGrid({ selectedCategory, onSelectCategory, onShowAll }: StoreCategoryGridProps) {
  return (
    <View style={styles.section}>
      <StoreSectionHeader
        title="Yaşam alanları"
        subtitle="İlgilendiğin alanı seç, sana uygun içerikleri keşfet."
        actionLabel="Tüm alanlar →"
        onAction={onShowAll}
      />

      <View style={styles.grid}>
        {STORE_CATEGORIES.map(category => {
          const isSelected = selectedCategory === category.id;
          const tone = resolveStoreTone(category.tone);

          return (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityLabel={`${category.title} alanı, ${category.description}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelectCategory(category.id)}
              style={({ pressed }) => [styles.card, isSelected && styles.cardSelected, pressed && styles.cardPressed]}
            >
              <View style={[styles.iconBox, { backgroundColor: tone.tint }]}>
                <Ionicons name={category.icon} size={20} color={tone.color} />
              </View>
              <Text style={styles.cardTitle}>{category.title}</Text>
              <Text style={[styles.cardDesc, isSelected && styles.cardDescSelected]}>{category.description}</Text>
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: mobileTheme.spacing.sm + mobileTheme.spacing.xxs,
  },
  card: {
    width: "48.5%",
    minHeight: 116,
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    gap: mobileTheme.spacing.xs,
  },
  cardSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
    ...mobileTheme.shadow.card,
  },
  cardPressed: {
    opacity: 0.84,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: mobileTheme.spacing.xs,
  },
  cardTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  cardDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  cardDescSelected: {
    color: mobileTheme.colors.textMuted,
  },
}));
