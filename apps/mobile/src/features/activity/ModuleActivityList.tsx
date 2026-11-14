import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import {
  formatDuration,
  formatTarget,
  formatTimeOfDay,
  getBlockMinutes,
  type DayActivity,
  type DayActivityModule,
  type DayActivitySummary,
  type PlanBlock,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { DeleteConfirmRow } from "@/components/ui/DeleteConfirmRow";
import { canDeleteActivity } from "@/features/activity/activityRecords";
import { metaFor } from "@/features/activity/ActivityRow";
import type { TodayCourseBreakMeta } from "@/features/courses";
import { mobileTheme, themedStyles } from "@/theme";

interface ModuleActivityItemProps {
  item: DayActivity;
  onDelete?: (item: DayActivity) => void;
}

function ModuleActivityItem({ item, onDelete }: ModuleActivityItemProps) {
  const [confirming, setConfirming] = useState(false);
  const deletable = onDelete !== undefined && canDeleteActivity(item);
  const time = formatTimeOfDay(item.occurredAt);

  if (confirming && deletable) {
    return (
      <View style={styles.itemWrapper}>
        <View style={styles.timeAxisCol}>
          <Text style={styles.timeLabel}>{time}</Text>
          <View style={styles.verticalLine} />
        </View>
        <View style={styles.blockCard}>
          <DeleteConfirmRow
            title={item.title}
            label={`${item.title} kaydını sil`}
            onCancel={() => setConfirming(false)}
            onConfirm={() => onDelete(item)}
          />
        </View>
      </View>
    );
  }

  const durationText = item.durationMinutes > 0 ? formatDuration(item.durationMinutes) : null;
  const label = `${time} ${item.title}${item.detail ? `, ${item.detail}` : ""}${durationText ? `, ${durationText}` : ""}`;

  return (
    <View style={styles.itemWrapper}>
      {/* Sol Zaman ve Çizgi */}
      <View style={styles.timeAxisCol}>
        <Text style={styles.timeLabel}>{time}</Text>
        <View style={styles.verticalLine} />
      </View>

      {/* Sağ Blok Kartı (Salt Okunur) */}
      <View accessible accessibilityLabel={label} style={styles.blockCard}>
        <View style={styles.blockHeader}>
          <View style={styles.headerLeft} />

          <View style={styles.headerRight}>
            {durationText ? (
              <View style={styles.durationBadge}>
                <Ionicons name="time-outline" size={11} color={mobileTheme.colors.textMuted} />
                <Text style={styles.durationText}>{durationText}</Text>
              </View>
            ) : null}

            {deletable ? (
              <Pressable
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`${item.title} kaydını sil`}
                onPress={() => setConfirming(true)}
                style={styles.deleteBtn}
              >
                <Ionicons name="trash-outline" size={14} color={mobileTheme.colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.blockBody}>
          <View style={styles.bodyContent}>
            <Text numberOfLines={2} style={styles.blockTitle}>
              {item.title}
            </Text>
            {item.detail ? (
              <Text numberOfLines={1} style={styles.blockDetail}>
                {item.detail}
              </Text>
            ) : null}
          </View>

          <View style={styles.statusWrap}>
            <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.success} />
          </View>
        </View>
      </View>
    </View>
  );
}

interface ModulePlanItemProps {
  block: PlanBlock;
  courseMeta?: TodayCourseBreakMeta;
  onPress?: (block: PlanBlock) => void;
  onToggleDone?: (block: PlanBlock) => void;
}

function ModulePlanItem({ block, courseMeta, onPress, onToggleDone }: ModulePlanItemProps) {
  const time = block.start ?? "—";
  const durationMinutes = getBlockMinutes(block) || 30;
  const timeRangeText =
    block.start && block.end
      ? `${block.start} - ${block.end}`
      : `Gün içinde${block.target ? ` · ${formatTarget(block.target)}` : ""}`;

  return (
    <View style={styles.itemWrapper}>
      {/* Sol Zaman ve Çizgi */}
      <View style={styles.timeAxisCol}>
        <Text style={styles.timeLabel}>{time}</Text>
        <View style={styles.verticalLine} />
      </View>

      {/* Sağ Blok Kartı */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${block.title}, ${timeRangeText}, ${block.done ? "tamamlandı" : "bekliyor"}`}
        onPress={() => onPress?.(block)}
        style={[styles.blockCard, block.done && styles.blockCardDone]}
      >
        <View style={styles.blockHeader}>
          <View style={styles.headerLeft}>
            <Text style={styles.planBadgeText}>{courseMeta ? `${courseMeta.periodIndex}. DERS` : "PLAN"}</Text>
          </View>

          <View style={styles.headerRight}>
            <View style={styles.durationBadge}>
              <Ionicons name="time-outline" size={11} color={mobileTheme.colors.textMuted} />
              <Text style={styles.durationText}>{durationMinutes} dk</Text>
            </View>
          </View>
        </View>

        <View style={styles.blockBody}>
          <View style={styles.bodyContent}>
            <Text numberOfLines={2} style={[styles.blockTitle, block.done && styles.blockTitleDone]}>
              {block.title}
            </Text>
            {block.target ? (
              <Text numberOfLines={1} style={styles.blockDetail}>
                Hedef: {formatTarget(block.target)}
              </Text>
            ) : null}
          </View>

          {!courseMeta ? (
            <Pressable
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={block.done ? "Tamamlandı" : "Tamamla"}
              onPress={() => onToggleDone?.(block)}
              style={styles.statusWrap}
            >
              <Ionicons
                name={block.done ? "checkmark-circle" : "ellipse-outline"}
                size={20}
                color={block.done ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
              />
            </Pressable>
          ) : (
            <View style={styles.statusWrap}>
              <Ionicons
                name={block.done ? "checkmark-circle" : "ellipse-outline"}
                size={20}
                color={block.done ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
              />
            </View>
          )}
        </View>
      </Pressable>
    </View>
  );
}

function moduleOfBlock(block: PlanBlock, isCourse: boolean): DayActivityModule | "courses" {
  if (isCourse || block.id.startsWith("course-slot-")) return "courses";
  if (block.link?.module) return block.link.module;
  const cat = (block.category || "").toLowerCase();
  if (cat.includes("sağlık") || cat.includes("fitness")) return "health";
  if (cat.includes("spor") || cat.includes("yürüyüş") || cat.includes("koşu")) return "sports";
  if (cat.includes("sınav") || cat.includes("çalışma") || cat.includes("ders")) return "exams";
  if (cat.includes("dil") || cat.includes("ingilizce")) return "language";
  if (cat.includes("kitap") || cat.includes("oku")) return "library";
  if (
    cat.includes("namaz") ||
    cat.includes("islam") ||
    cat.includes("kuran") ||
    cat.includes("dua") ||
    cat.includes("ibadet")
  )
    return "islam";
  if (cat.includes("kod") || cat.includes("yazılım") || cat.includes("tech")) return "tech";
  return "other";
}

export interface ModuleActivityListProps {
  summary: DayActivitySummary;
  plans?: readonly PlanBlock[];
  courseMetaByBlockId?: ReadonlyMap<string, TodayCourseBreakMeta>;
  /** Birleşik kart içinde gömülü kullanıldığında dış Card ve tekrarlı başlık satırını gizler. */
  embedded?: boolean;
  onToggleDone?: (block: PlanBlock) => void;
  onPressBlock?: (block: PlanBlock) => void;
  onDelete?: (item: DayActivity) => void;
  onOpenModules?: () => void;
}

/**
 * Alanlara göre görünüm: Saatlik çizelge kart tasarımına uyarlanmış tek ana kart yapısı.
 * Her alan başlık satırıyla ayrılır, kayıtlar ve planlar modern blok kartı hiyerarşisinde gösterilir.
 */
export function ModuleActivityList({
  summary,
  plans = [],
  courseMetaByBlockId,
  embedded = false,
  onToggleDone,
  onPressBlock,
  onDelete,
  onOpenModules,
}: ModuleActivityListProps) {
  const rowHandlers = onDelete ? { onDelete } : {};

  // Group plans and activities by module
  const moduleKeys = new Set<string>();
  for (const item of summary.items) {
    moduleKeys.add(item.module);
  }
  for (const block of plans) {
    const isCourse = courseMetaByBlockId?.has(block.id) ?? false;
    moduleKeys.add(moduleOfBlock(block, isCourse));
  }

  const preferredOrder = ["exams", "courses", "library", "sports", "language", "islam", "tech", "health", "other"];
  const sortedModuleKeys = Array.from(moduleKeys).sort((a, b) => {
    const aIdx = preferredOrder.indexOf(a);
    const bIdx = preferredOrder.indexOf(b);
    return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx);
  });

  const totalCount = summary.items.length + plans.length;
  const totalPlanMinutes = plans.reduce((sum, b) => sum + (getBlockMinutes(b) || 0), 0);
  const totalMinutes = summary.totalMinutes + totalPlanMinutes;
  const totalTimeText = totalMinutes > 0 ? ` · ${formatDuration(totalMinutes)}` : "";
  const badgeText = totalCount === 0 ? "Kayıt / Plan Yok" : `${totalCount} Öğe${totalTimeText}`;

  const body =
    totalCount === 0 ? (
      <View style={styles.emptyContainer}>
        <Ionicons name="apps-outline" size={26} color={mobileTheme.colors.textMuted} />
        <Text style={styles.emptyText}>Bu gün için henüz alan aktivitesi veya planı bulunmuyor.</Text>
        {onOpenModules ? (
          <Pressable
            style={styles.emptyActionBtn}
            onPress={onOpenModules}
            accessibilityRole="button"
            accessibilityLabel="Alanları aç"
          >
            <Ionicons name="apps" size={15} color={mobileTheme.colors.primary} />
            <Text style={styles.emptyActionBtnText}>Alanları Aç</Text>
          </Pressable>
        ) : null}
      </View>
    ) : (
      <View style={styles.sectionsContainer}>
        {sortedModuleKeys.map(modKey => {
          const meta = metaFor(modKey as DayActivityModule);
          const items = summary.items.filter(item => item.module === modKey);
          const modPlans = plans.filter(b => moduleOfBlock(b, courseMetaByBlockId?.has(b.id) ?? false) === modKey);
          const modCount = items.length + modPlans.length;
          const modMinutes =
            items.reduce((sum, a) => sum + a.durationMinutes, 0) +
            modPlans.reduce((sum, b) => sum + (getBlockMinutes(b) || 0), 0);

          return (
            <View key={modKey} style={styles.moduleSection}>
              <View style={styles.moduleHeaderRow}>
                <View style={[styles.moduleIconBadge, { backgroundColor: meta.tint }]}>
                  <Ionicons name={meta.icon} size={14} color={meta.color} />
                </View>
                <Text style={styles.moduleName} accessibilityRole="header">
                  {meta.name}
                </Text>
                {modCount > 0 ? (
                  <View style={styles.moduleBadge}>
                    <Text style={styles.moduleBadgeText}>
                      {modCount} öğe{modMinutes > 0 ? ` · ${formatDuration(modMinutes)}` : ""}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.itemsList}>
                {modPlans.map(block => (
                  <ModulePlanItem
                    key={`plan-${block.id}`}
                    block={block}
                    courseMeta={courseMetaByBlockId?.get(block.id)}
                    onPress={onPressBlock}
                    onToggleDone={onToggleDone}
                  />
                ))}
                {items.map(item => (
                  <ModuleActivityItem key={`activity-${item.id}`} item={item} {...rowHandlers} />
                ))}
              </View>
            </View>
          );
        })}
      </View>
    );

  if (embedded) {
    return body;
  }

  return (
    <Card style={styles.card}>
      {/* Üst Başlık Satırı */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="apps" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Alanlara Göre Dağılım</Text>
            <Text style={styles.cardSubtitle}>Günün alan aktiviteleri ve planları</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeText}</Text>
        </View>
      </View>

      {body}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: mobileTheme.spacing.lg,
    gap: 10,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  emptyActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  emptyActionBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  sectionsContainer: {
    gap: mobileTheme.spacing.md,
  },
  moduleSection: {
    gap: mobileTheme.spacing.sm,
  },
  moduleHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingBottom: mobileTheme.spacing.xs,
  },
  moduleIconBadge: {
    width: 24,
    height: 24,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleName: {
    flex: 1,
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  moduleBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 6,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  moduleBadgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  itemsList: {
    gap: 6,
  },
  itemWrapper: {
    flexDirection: "row",
    gap: 10,
  },
  timeAxisCol: {
    minWidth: 50,
    alignItems: "center",
  },
  timeLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    marginTop: mobileTheme.spacing.xs,
    fontVariant: ["tabular-nums"],
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: mobileTheme.colors.border,
    marginVertical: mobileTheme.spacing.xs,
  },
  blockCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 48,
    marginBottom: mobileTheme.spacing.xs,
  },
  blockCardDone: {
    opacity: 0.7,
    backgroundColor: mobileTheme.colors.surface,
  },
  planBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  blockTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  blockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  durationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  durationText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  deleteBtn: {
    padding: mobileTheme.spacing.xxs,
    marginLeft: mobileTheme.spacing.xxs,
  },
  blockBody: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  bodyContent: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  blockTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  blockDetail: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  statusWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: mobileTheme.spacing.xs,
  },
}));
