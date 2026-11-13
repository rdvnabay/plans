import { useState } from "react";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import {
  addDaysToKey,
  createEmptyDayPlan,
  findOverlappingBlock,
  formatClock,
  formatDuration,
  formatTarget,
  isTimed,
  parseClock,
  type PlanBlock,
} from "@personalhub/shared";
import { Sheet } from "@/components/ui/Sheet";
import { moduleCatalog } from "@/features/modules";
import { PlanEditForm } from "@/features/plan/PlanEditForm";
import { PlanInlineLog } from "@/features/plan/PlanInlineLog";
import { getKindMeta, kindOf } from "@/features/plan/planKinds";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

export type BlockEditorTarget =
  | { mode: "create"; dateKey: string; start: number | null; duration?: number }
  | {
      mode: "edit";
      dateKey: string;
      block: PlanBlock;
      /** Kayıtla karşılanmış planlarda başlangıçta tamamlandı görünmesi için. */
      isCompleted?: boolean;
      /** Açılışta doğrudan ilerleme kaydı görünümünü göstermek için (`"log"`). */
      initialTab?: "edit" | "log";
      /** Odak sayacından gelindiyse odakta geçen dakika. */
      focusMinutes?: number;
    };

type BlockEditorSheetProps = {
  target: BlockEditorTarget | null;
  onClose: () => void;
  /** Yarına taşıma işlemi (geri al bildirimi destekli özel işleyici verilebilir). */
  onMoveToTomorrow?: (block: PlanBlock) => void;
  /** Tamamlama geri bildirimi (ses/titreşim). */
  onCompletionFeedback?: () => void;
  /** İlerleme kaydı girildiğinde bildirim göstermek için geri çağırım. */
  onLogged?: (message: string) => void;
};

type EditorView = "detail" | "edit" | "log";

const MINUTES_PER_DAY = 24 * 60;
const FALLBACK_START = 9 * 60;
const QUICK_SHIFTS = [
  { label: "Şimdi", minutes: 0, isNow: true },
  { label: "+15 dk", minutes: 15, isNow: false },
  { label: "+30 dk", minutes: 30, isNow: false },
  { label: "+1 sa", minutes: 60, isNow: false },
] as const;

function getBlockDuration(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null) return 30;
  return Math.max(15, end - start);
}

function clampStart(minutes: number, duration: number): number {
  return Math.max(0, Math.min(MINUTES_PER_DAY - Math.min(duration, 15) - 1, minutes));
}

function formatSummaryMeta(block: PlanBlock, areaLabel: string): string {
  const parts: string[] = [];
  if (isTimed(block)) {
    parts.push(`${block.start} – ${block.end}`);
    parts.push(formatDuration(getBlockDuration(block)));
  } else {
    parts.push("Gün içinde");
  }
  if (block.target) {
    parts.push(formatTarget(block.target));
  }
  parts.push(areaLabel);
  return parts.join(" · ");
}

/**
 * Kademeli açılım (progressive disclosure) ilkesiyle çalışan kompakt plan çekmecesi:
 * - Plan kartına dokunulduğunda yalın "Plan detayı" (özet + tek dokunuşlu hızlı işlemler) açılır.
 * - "Düzenle" veya "İlerleme Kaydet" seçildiğinde aynı panel içinde ilgili görünüme geçilir.
 */
export function BlockEditorSheet({
  target,
  onClose,
  onMoveToTomorrow,
  onCompletionFeedback,
  onLogged,
}: BlockEditorSheetProps) {
  const plan = useDayPlan(target?.dateKey ?? null) ?? createEmptyDayPlan();
  if (!target) return <Sheet visible={false} title="" onClose={onClose} />;

  if (target.mode === "create") {
    return (
      <Sheet visible title="Plan ekle" onClose={onClose}>
        <PlanEditForm
          key={`create-${target.dateKey}-${target.start}`}
          dateKey={target.dateKey}
          defaultStart={target.start}
          defaultDuration={target.duration ?? 30}
          existingBlocks={plan.activities}
          onSaved={onClose}
        />
      </Sheet>
    );
  }

  return (
    <EditBlockSheetContent
      key={`edit-${target.block.id}-${target.initialTab ?? "detail"}`}
      target={target}
      existingBlocks={plan.activities}
      onClose={onClose}
      onMoveToTomorrow={onMoveToTomorrow}
      onCompletionFeedback={onCompletionFeedback}
      onLogged={onLogged}
    />
  );
}

function EditBlockSheetContent({
  target,
  existingBlocks,
  onClose,
  onMoveToTomorrow,
  onCompletionFeedback,
  onLogged,
}: {
  target: Extract<BlockEditorTarget, { mode: "edit" }>;
  existingBlocks: readonly PlanBlock[];
  onClose: () => void;
  onMoveToTomorrow?: (block: PlanBlock) => void;
  onCompletionFeedback?: () => void;
  onLogged?: (message: string) => void;
}) {
  const { block, dateKey } = target;
  const canLogProgress = Boolean(block.link?.refId);
  const [view, setView] = useState<EditorView>(target.initialTab === "log" && canLogProgress ? "log" : "detail");
  const [isDone, setIsDone] = useState<boolean>(Boolean(block.done || target.isCompleted));
  const [overlapNotice, setOverlapNotice] = useState<string | null>(null);

  const kind = kindOf(block);
  const meta = getKindMeta(kind);
  const linkedModule = block.link?.module ? moduleCatalog.find(entry => entry.key === block.link?.module) : undefined;
  const sheetTitle = view === "edit" ? "Planı düzenle" : view === "log" ? "İlerleme kaydet" : "Plan detayı";

  const handleToggleDone = () => {
    const nextDone = !isDone;
    setIsDone(nextDone);
    if (nextDone) onCompletionFeedback?.();
    void planActions.setDone(dateKey, block.id, nextDone);
    if (nextDone) onClose();
  };

  const handleLogged = (message: string) => {
    if (!isDone) onCompletionFeedback?.();
    void planActions.setDone(dateKey, block.id, true);
    onLogged?.(message);
    onClose();
  };

  const applyQuickTime = (deltaMinutes: number, snapNow: boolean) => {
    const duration = getBlockDuration(block);
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const baseStart = snapNow ? nowMins : (parseClock(block.start) ?? nowMins);
    const nextStart = clampStart(baseStart + deltaMinutes, duration);
    const nextEnd = Math.min(nextStart + duration, MINUTES_PER_DAY - 1);
    const conflict = findOverlappingBlock(existingBlocks, nextStart, nextEnd, block.id);
    if (conflict) {
      setOverlapNotice(`“${conflict.title}” (${conflict.start}–${conflict.end}) ile çakışıyor.`);
      return;
    }
    const { id: _id, ...rest } = block;
    void planActions.replaceBlock(dateKey, block.id, {
      ...rest,
      start: formatClock(nextStart),
      end: formatClock(nextEnd),
    });
    onClose();
  };

  const handleClearTime = () => {
    const { id: _id, start: _start, end: _end, ...rest } = block;
    void planActions.replaceBlock(dateKey, block.id, rest);
    onClose();
  };

  const handleMoveTomorrow = () => {
    onClose();
    if (onMoveToTomorrow) {
      onMoveToTomorrow(block);
    } else {
      void planActions.moveBlockToDay(dateKey, addDaysToKey(dateKey, 1), block.id);
    }
  };

  const handleDelete = () => {
    void planActions.removeBlock(dateKey, block.id);
    onClose();
  };

  return (
    <Sheet visible title={sheetTitle} onClose={onClose}>
      {view === "log" ? (
        <PlanInlineLog
          block={block}
          {...(target.focusMinutes !== undefined ? { focusMinutes: target.focusMinutes } : {})}
          onBack={() => setView("detail")}
          onLogged={handleLogged}
        />
      ) : view === "edit" ? (
        <PlanEditForm
          dateKey={dateKey}
          initial={block}
          defaultStart={FALLBACK_START}
          existingBlocks={existingBlocks}
          onBack={() => setView("detail")}
          onSaved={onClose}
        />
      ) : (
        <View style={styles.detailContainer}>
          {/* 1. PLAN ÖZET BAŞLIĞI */}
          <View style={styles.summaryCard}>
            <View style={styles.iconBox}>
              <Ionicons name={meta.icon} size={20} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.summaryCopy}>
              <Text numberOfLines={2} style={[styles.summaryTitle, isDone && styles.summaryTitleDone]}>
                {block.title}
              </Text>
              <Text numberOfLines={1} style={styles.summaryMeta}>
                {formatSummaryMeta(block, meta.label)}
              </Text>
            </View>
            {linkedModule ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${linkedModule.title} alanına git`}
                hitSlop={8}
                onPress={() => {
                  onClose();
                  router.push(linkedModule.route);
                }}
                style={({ pressed }) => [styles.moduleJumpBtn, pressed && styles.pressed]}
              >
                <Ionicons name="open-outline" size={16} color={mobileTheme.colors.primary} />
              </Pressable>
            ) : null}
          </View>

          {/* 2. BİRİNCİL EYLEMLER (Tamamla + İlerleme Kaydet / Düzenle) */}
          <View style={styles.primaryRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isDone ? "Tamamlandı, geri almak için dokun" : "Tamamlandı olarak işaretle"}
              onPress={handleToggleDone}
              style={({ pressed }) => [
                styles.primaryBtn,
                styles.statusBtn,
                isDone && styles.statusBtnDone,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={isDone ? "checkmark-circle" : "checkmark-circle-outline"}
                size={18}
                color={isDone ? mobileTheme.colors.success : mobileTheme.colors.text}
              />
              <Text style={[styles.statusBtnText, isDone && styles.statusBtnTextDone]}>
                {isDone ? "Tamamlandı" : "Tamamla"}
              </Text>
            </Pressable>

            {canLogProgress ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="İlerleme kaydı gir"
                onPress={() => setView("log")}
                style={({ pressed }) => [styles.primaryBtn, styles.accentBtn, pressed && styles.pressed]}
              >
                <Ionicons name="stats-chart-outline" size={17} color={mobileTheme.colors.onPrimary} />
                <Text style={styles.accentBtnText}>İlerleme Kaydet</Text>
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Planı düzenle"
                onPress={() => setView("edit")}
                style={({ pressed }) => [styles.primaryBtn, styles.secondaryPrimaryBtn, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={18} color={mobileTheme.colors.primary} />
                <Text style={styles.secondaryPrimaryBtnText}>Düzenle</Text>
              </Pressable>
            )}
          </View>

          {/* 3. TEK DOKUNUŞLA HIZLI ZAMAN KAYDIRMA */}
          <View style={styles.quickTimeSection}>
            <View style={styles.quickTimeHeader}>
              <Text style={styles.sectionLabel}>Zamanı kaydır</Text>
              {isTimed(block) ? (
                <Pressable accessibilityRole="button" hitSlop={8} onPress={handleClearTime}>
                  <Text style={styles.inlineLinkText}>Gün içine al</Text>
                </Pressable>
              ) : null}
            </View>
            <View style={styles.shiftPillsRow}>
              {QUICK_SHIFTS.map(item => (
                <Pressable
                  key={item.label}
                  accessibilityRole="button"
                  accessibilityLabel={item.isNow ? "Planı şimdiye al" : `Planı ${item.label} ileri kaydır`}
                  onPress={() => applyQuickTime(item.minutes, item.isNow)}
                  style={({ pressed }) => [styles.shiftPill, pressed && styles.pressed]}
                >
                  {item.isNow ? <Ionicons name="play-outline" size={14} color={mobileTheme.colors.primary} /> : null}
                  <Text style={styles.shiftPillText}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
            {overlapNotice ? (
              <Text style={styles.errorText} accessibilityLiveRegion="polite">
                {overlapNotice}
              </Text>
            ) : null}
          </View>

          {/* 4. İKİNCİL EYLEMLER (Düzenle · Yarına Taşı · Sil) */}
          <View style={styles.footerRow}>
            {canLogProgress ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setView("edit")}
                style={({ pressed }) => [styles.footerActionBtn, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={16} color={mobileTheme.colors.textSecondary} />
                <Text style={styles.footerActionText}>Düzenle</Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={handleMoveTomorrow}
              style={({ pressed }) => [styles.footerActionBtn, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-forward-circle-outline" size={16} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.footerActionText}>Yarına taşı</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={handleDelete}
              style={({ pressed }) => [styles.footerActionBtn, pressed && styles.pressed]}
            >
              <Ionicons name="trash-outline" size={16} color={mobileTheme.colors.danger} />
              <Text style={styles.footerDangerText}>Sil</Text>
            </Pressable>
          </View>
        </View>
      )}
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  detailContainer: {
    gap: 12,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryCopy: {
    flex: 1,
    gap: 2,
  },
  summaryTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  summaryTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textSecondary,
  },
  summaryMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  moduleJumpBtn: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
  },
  statusBtn: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  statusBtnDone: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderColor: mobileTheme.colors.success,
  },
  statusBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  statusBtnTextDone: {
    color: mobileTheme.colors.success,
  },
  accentBtn: {
    backgroundColor: mobileTheme.colors.primary,
  },
  accentBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.onPrimary,
  },
  secondaryPrimaryBtn: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  secondaryPrimaryBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primaryDeep,
  },
  quickTimeSection: {
    gap: 6,
  },
  quickTimeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  inlineLinkText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  shiftPillsRow: {
    flexDirection: "row",
    gap: 8,
  },
  shiftPill: {
    flex: 1,
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  shiftPillText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  errorText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.danger,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  footerActionBtn: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 10,
  },
  footerActionText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  footerDangerText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.danger,
  },
  pressed: {
    opacity: 0.72,
  },
}));
