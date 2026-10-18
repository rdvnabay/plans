import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import {
  formatDuration,
  formatTarget,
  getBlockMinutes,
  isTimed,
  type DayFeedPlanItem,
  type DayFeedPlanStatus,
  type PlanBlock,
} from "@personalhub/shared";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

type BlockRowProps = {
  block: PlanBlock;
  isCurrent?: boolean;
  /** Gün akışındaki durum; verilmezse yalnızca `done` bayrağına bakılır. */
  status?: DayFeedPlanStatus;
  /** Hedefli planda kayıtlardan toplanan ilerleme ("12/20 sayfa"). */
  progress?: DayFeedPlanItem["progress"];
  /** Verilmezse tamamlama kutusu salt okunur gösterilir. */
  onToggleDone?: () => void;
  onPress?: () => void;
  /** Verilirse sağda çöp kutusu çıkar; silme satır içinde onaylanır. */
  onDelete?: () => void;
};

/** Plan satırı: solda tek dokunuşla tamamla, ortaya dokununca düzenle, sağdaki çöp kutusuyla onaylı sil. */
export function BlockRow({ block, isCurrent = false, status, progress, onToggleDone, onPress, onDelete }: BlockRowProps) {
  const [confirming, setConfirming] = useState(false);
  const done = block.done === true;
  // Kayıtla karşılanan plan tamamlanmış görünür; elle geri alınamaz (kaydı silmek gerekir).
  const logged = !done && status === "fulfilled";
  const checked = done || logged;
  const partial = status === "partial";
  const muted = checked || status === "missed";

  if (confirming && onDelete) {
    return (
      <View style={[styles.row, styles.confirmRow]} accessibilityLiveRegion="polite">
        <Ionicons name="trash-outline" size={20} color={mobileTheme.colors.danger} style={styles.confirmIcon} />
        <Text numberOfLines={2} style={styles.confirmText}>
          “{block.title}” silinsin mi?
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => setConfirming(false)}
          style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}
        >
          <Text style={styles.cancelText}>Vazgeç</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${block.title} planını sil`}
          onPress={() => {
            onDelete();
            AccessibilityInfo.announceForAccessibility(`${block.title} silindi`);
          }}
          style={({ pressed }) => [styles.confirmButton, styles.deleteButton, pressed && styles.pressed]}
        >
          <Text style={styles.deleteText}>Sil</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.row, isCurrent && styles.current]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked, disabled: logged || !onToggleDone }}
        accessibilityLabel={`${block.title} ${logged ? "kayıtla tamamlandı" : partial ? "kısmen yapıldı" : "tamamlandı"}`}
        disabled={logged || !onToggleDone}
        onPress={onToggleDone}
        style={styles.checkHit}
      >
        <View style={[styles.check, checked && styles.checkDone, partial && styles.checkPartial]}>
          {checked ? <Ionicons name="checkmark" size={16} color={mobileTheme.colors.onPrimary} /> : null}
          {partial ? <Ionicons name="contrast" size={18} color={mobileTheme.colors.primary} /> : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Planı düzenle"
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <View style={styles.copy}>
          <Text numberOfLines={1} style={[styles.title, muted && styles.titleMuted, done && styles.titleDone]}>
            {block.title}
          </Text>
          <View style={styles.metaRow}>
            {block.recurringId ? (
              <Ionicons
                name="repeat-outline"
                size={14}
                color={mobileTheme.colors.textMuted}
                accessibilityLabel="Tekrarlanan plan"
              />
            ) : null}
            <Text numberOfLines={1} style={styles.meta}>
              {describeBlock(block, progress)}
            </Text>
          </View>
        </View>
        {isCurrent ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Şimdi</Text>
          </View>
        ) : null}
      </Pressable>
      {onDelete ? (
        <IconButton
          icon="trash-outline"
          label={`${block.title} planını sil`}
          variant="plain"
          onPress={() => setConfirming(true)}
        />
      ) : (
        <View style={styles.endSpacer} />
      )}
    </View>
  );
}

/** "09:00–09:45 · 45 dk · Kitaplar", "Gün içinde · 20 sayfa · Kitaplar"; ilerleme varsa "12/20 sayfa". */
export function describeBlock(block: PlanBlock, progress?: DayFeedPlanItem["progress"]): string {
  const parts = isTimed(block)
    ? [`${block.start}–${block.end}`, formatDuration(getBlockMinutes(block))]
    : ["Gün içinde"];
  if (progress) parts.push(`${progress.value}/${formatTarget(progress.target)}`);
  else if (block.target) parts.push(formatTarget(block.target));
  parts.push(block.category);
  return parts.join(" · ");
}

const styles = themedStyles(() => ({
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 4,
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
  checkPartial: { borderColor: mobileTheme.colors.primary },
  body: { flex: 1, minHeight: 64, flexDirection: "row", alignItems: "center", gap: 8 },
  pressed: { opacity: 0.7 },
  copy: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  titleMuted: { color: mobileTheme.colors.textMuted },
  titleDone: { textDecorationLine: "line-through" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  meta: { flexShrink: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  badgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.onPrimary },
  endSpacer: { width: 8 },
  confirmRow: {
    gap: 8,
    paddingLeft: 16,
    paddingRight: 8,
    borderColor: mobileTheme.colors.danger,
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  confirmIcon: { marginRight: 2 },
  confirmText: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  confirmButton: {
    minHeight: mobileTheme.touchTarget.min,
    minWidth: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  deleteButton: { backgroundColor: mobileTheme.colors.danger },
  cancelText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  deleteText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
}));
