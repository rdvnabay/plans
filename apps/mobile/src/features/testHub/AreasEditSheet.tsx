import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Sheet } from "@/components/ui/Sheet";
import type { ModuleKey } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";
import type { AreaDisplayItem } from "./areasData";

type AreasEditSheetProps = {
  visible: boolean;
  items: readonly AreaDisplayItem[];
  pinnedKeys: ReadonlySet<ModuleKey>;
  hiddenKeys: ReadonlySet<ModuleKey>;
  onClose: () => void;
  onTogglePin: (key: ModuleKey) => void;
  onToggleHidden: (key: ModuleKey) => void;
};

/** Alanlar ekranındaki Düzenle / Alan ekle alt paneli: sabitleme ve görünürlük yönetimi. */
export function AreasEditSheet({
  visible,
  items,
  pinnedKeys,
  hiddenKeys,
  onClose,
  onTogglePin,
  onToggleHidden,
}: AreasEditSheetProps) {
  return (
    <Sheet visible={visible} title="Alanları düzenle" onClose={onClose}>
      <Text style={styles.description}>
        Sık kullandığın modülleri üst bölüme sabitleyebilir veya kullanmadıklarını gizleyebilirsin.
      </Text>

      <View style={styles.list}>
        {items.map(item => {
          const isPinned = pinnedKeys.has(item.key);
          const isHidden = hiddenKeys.has(item.key);
          const statusLabel = isHidden ? "Gizli" : isPinned ? "Sabitlenenler" : "Diğer alanlar";

          return (
            <View key={item.key} style={[styles.row, isHidden && styles.rowDimmed]}>
              <View style={[styles.iconBox, { backgroundColor: item.tint }]}>
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>

              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowMeta}>{statusLabel}</Text>
              </View>

              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isPinned ? `${item.title} sabitlemesini kaldır` : `${item.title} alanını sabitle`}
                  accessibilityState={{ selected: isPinned, disabled: isHidden }}
                  disabled={isHidden}
                  onPress={() => onTogglePin(item.key)}
                  style={({ pressed }) => [
                    styles.iconAction,
                    isPinned && styles.iconActionActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={isPinned ? "bookmark" : "bookmark-outline"}
                    size={18}
                    color={isPinned ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
                  />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isHidden ? `${item.title} alanını ekle` : `${item.title} alanını gizle`}
                  accessibilityState={{ selected: !isHidden }}
                  onPress={() => onToggleHidden(item.key)}
                  style={({ pressed }) => [styles.iconAction, pressed && styles.pressed]}
                >
                  <Ionicons
                    name={isHidden ? "add-circle-outline" : "eye-outline"}
                    size={20}
                    color={isHidden ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  description: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  list: {
    gap: mobileTheme.spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  rowDimmed: {
    opacity: 0.6,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBody: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  rowTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  rowMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  iconAction: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  iconActionActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
}));
