import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import {
  formatDuration,
  formatTarget,
  getBlockMinutes,
  isTimed,
  type DayFeedPlanItem,
  type DayFeedPlanStatus,
  type PlanBlock,
} from "@personalhub/shared";
import { DeleteConfirmRow } from "@/components/ui/DeleteConfirmRow";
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
export function BlockRow({
  block,
  isCurrent = false,
  status,
  progress,
  onToggleDone,
  onPress,
  onDelete,
}: BlockRowProps) {
  const [confirming, setConfirming] = useState(false);
  const done = block.done === true;
  // Kayıtla karşılanan plan tamamlanmış görünür; elle geri alınamaz (kaydı silmek gerekir).
  const logged = !done && status === "fulfilled";
  const checked = done || logged;
  const partial = status === "partial";
  const missed = !checked && status === "missed";
  const muted = checked || missed;
  // Kutunun adı "… tamamlandı"; işaretli olup olmadığını ekran okuyucu durumdan okur. Kayıtla, kısmen ve
  // kaçırılan planlar işaretten anlaşılmadığı için adlarında ayrıca söylenir.
  const stateLabel = logged ? "kayıtla tamamlandı" : partial ? "kısmen yapıldı" : missed ? "kaçırıldı" : "tamamlandı";

  if (confirming && onDelete) {
    return (
      <DeleteConfirmRow
        title={block.title}
        label={`${block.title} planını sil`}
        onCancel={() => setConfirming(false)}
        onConfirm={onDelete}
        style={[styles.row, styles.confirmRow]}
      />
    );
  }

  return (
    <View style={[styles.row, isCurrent && styles.current]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: partial ? "mixed" : checked, disabled: logged || !onToggleDone }}
        accessibilityLabel={`${block.title} ${stateLabel}`}
        disabled={logged || !onToggleDone}
        onPress={onToggleDone}
        style={styles.checkHit}
      >
        <View style={[styles.check, checked && styles.checkDone, partial && styles.checkPartial]}>
          {checked ? <Ionicons name="checkmark" size={16} color={mobileTheme.colors.onPrimary} /> : null}
          {partial ? <Ionicons name="contrast" size={18} color={mobileTheme.colors.primary} /> : null}
          {/* Kaçırılan plan yalnız soluk renkle değil, çarpı işaretiyle de ayrılır. */}
          {missed ? <Ionicons name="close" size={16} color={mobileTheme.colors.textMuted} /> : null}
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
  meta: {
    flexShrink: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  badgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.onPrimary },
  endSpacer: { width: 8 },
  // Plan satırının kenarlığı ve yüksekliği korunur; ezdiği sağ boşluk ve zemin onay satırındaki değerlere döner.
  confirmRow: {
    paddingRight: 8,
    borderColor: mobileTheme.colors.danger,
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
}));
