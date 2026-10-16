import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatDuration, getBlockMinutes, type PlanBlock } from "@personalhub/shared";
import { mobileTheme } from "@/theme";

type BlockRowProps = {
  block: PlanBlock;
  isCurrent?: boolean;
  onToggleDone: () => void;
  onPress?: () => void;
};

/** Plan bloğu satırı: solda tek dokunuşla tamamla, satıra dokununca düzenle. */
export function BlockRow({ block, isCurrent = false, onToggleDone, onPress }: BlockRowProps) {
  const done = block.done === true;
  return (
    <View style={[styles.row, isCurrent && styles.current]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${block.title} tamamlandı`}
        onPress={onToggleDone}
        style={styles.checkHit}
      >
        <View style={[styles.check, done && styles.checkDone]}>
          {done ? <Ionicons name="checkmark" size={16} color={mobileTheme.colors.onPrimary} /> : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Bloğu düzenle"
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <View style={styles.copy}>
          <Text numberOfLines={1} style={[styles.title, done && styles.titleDone]}>
            {block.title}
          </Text>
          <Text numberOfLines={1} style={styles.meta}>
            {block.start}–{block.end} · {formatDuration(getBlockMinutes(block))} · {block.category}
          </Text>
        </View>
        {isCurrent ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Şimdi</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  current: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  checkHit: { width: 56, height: 64, alignItems: "center", justifyContent: "center" },
  check: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    borderWidth: 2,
    borderColor: mobileTheme.colors.textMuted,
  },
  checkDone: { borderColor: mobileTheme.colors.success, backgroundColor: mobileTheme.colors.success },
  body: { flex: 1, minHeight: 64, flexDirection: "row", alignItems: "center", gap: 8 },
  pressed: { opacity: 0.7 },
  copy: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  titleDone: { color: mobileTheme.colors.textMuted, textDecorationLine: "line-through" },
  meta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  badgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.onPrimary },
});
