import { useCallback, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatTarget, logicalDayKey, type PlanBlock } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { moduleCatalog, type ModuleEntry } from "@/features/modules";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";

export type TodayAreaModule = "courses" | "exams" | "islam" | "language" | "library" | "sports";

export type TodayAreaPlanWidgetProps = {
  module: TodayAreaModule;
  title?: string;
};

export function isBlockForModule(block: PlanBlock, module: TodayAreaModule): boolean {
  if (block.link?.module) {
    return block.link.module === module;
  }
  const cat = (block.category || "").toLowerCase();
  const title = (block.title || "").toLowerCase();
  const combined = `${cat} ${title}`;

  switch (module) {
    case "courses":
      return block.id.startsWith("course-slot-") || combined.includes("ders programı") || cat === "dersler";
    case "exams":
      return (
        combined.includes("sınav") ||
        combined.includes("deneme") ||
        combined.includes("tyt") ||
        combined.includes("ayt") ||
        combined.includes("kpss") ||
        combined.includes("yks") ||
        combined.includes("soru") ||
        cat.includes("ders")
      );
    case "islam":
      return (
        combined.includes("namaz") ||
        combined.includes("islam") ||
        combined.includes("kuran") ||
        combined.includes("kur'an") ||
        combined.includes("dua") ||
        combined.includes("zikir") ||
        combined.includes("ibadet") ||
        combined.includes("tefekkür")
      );
    case "language":
      return (
        combined.includes("dil") ||
        combined.includes("ingilizce") ||
        combined.includes("kelime") ||
        combined.includes("almanca") ||
        combined.includes("fransızca") ||
        combined.includes("vocab")
      );
    case "library":
      return (
        combined.includes("kitap") ||
        combined.includes("oku") ||
        combined.includes("roman") ||
        combined.includes("sayfa") ||
        combined.includes("kütüphane")
      );
    case "sports":
      return (
        combined.includes("spor") ||
        combined.includes("koşu") ||
        combined.includes("fitness") ||
        combined.includes("antrenman") ||
        combined.includes("yürüyüş") ||
        combined.includes("egzersiz") ||
        combined.includes("sağlık")
      );
  }
}

type FocusCardItemProps = {
  block: PlanBlock;
  todayKey: string;
  moduleEntry?: ModuleEntry;
  onToggleComplete: (id: string) => void;
};

function TodayPlanFocusCard({ block, todayKey: _todayKey, moduleEntry, onToggleComplete }: FocusCardItemProps) {
  const isCompleted = Boolean(block.done);

  const timeRangeText = useMemo(() => {
    if (block.start && block.end) return `${block.start} – ${block.end}`;
    if (block.start) return `${block.start}`;
    return "Gün içinde";
  }, [block.start, block.end]);

  const categoryLabel = block.link?.label || block.category || moduleEntry?.title || "Plan";
  const iconName = moduleEntry?.icon ?? "sparkles-outline";
  const color = moduleEntry?.color ?? mobileTheme.colors.primary;
  const tint = moduleEntry?.tint ?? mobileTheme.colors.primarySoft;
  const targetMetric = block.target ? formatTarget(block.target) : null;

  return (
    <Card style={styles.focusCard}>
      {/* Üst Satır: Kategori Rozeti ve Saat Dilimi */}
      <View style={styles.focusTopRow}>
        <View style={[styles.categoryPill, { backgroundColor: tint }]}>
          <Ionicons name={iconName} size={13} color={color} />
          <Text style={[styles.categoryText, { color }]} numberOfLines={1}>
            {categoryLabel}
          </Text>
        </View>
        <Text style={styles.timeRangeText}>{timeRangeText}</Text>
      </View>

      {/* Aktivite Başlığı */}
      <Text style={styles.focusTitle}>{block.title}</Text>

      {/* Hedef Bilgisi (varsa) */}
      {targetMetric ? (
        <View style={styles.metricRow}>
          <Ionicons name="flag-outline" size={14} color={mobileTheme.colors.textSecondary} />
          <Text style={styles.metricText}>Hedef: {targetMetric}</Text>
        </View>
      ) : null}

      {/* Eylem Butonu: Tamamlandı / Tamamla */}
      <View style={styles.actionRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isCompleted ? `${block.title} tamamlandı, geri almak için dokun` : `${block.title} tamamla`
          }
          hitSlop={8}
          onPress={() => onToggleComplete(block.id)}
          style={[styles.completeBtn, isCompleted && styles.completeBtnActive]}
        >
          <Ionicons
            name={isCompleted ? "checkmark-circle" : "ellipse-outline"}
            size={18}
            color={isCompleted ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.completeBtnText, isCompleted && styles.completeBtnTextActive]}>
            {isCompleted ? "Tamamlandı" : "Tamamla"}
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

/**
 * Test4 Kadran (Dial) prototipindeki odak aktivite widget'ını alan özet sayfalarında sunar.
 * O günün planında ilgili alana ait aktivite yoksa bileşen render edilmez (`null`).
 */
export function TodayAreaPlanWidget({ module, title = "Bugünün Planı" }: TodayAreaPlanWidgetProps) {
  const now = useNow();
  const todayKey = logicalDayKey(now);
  const todayPlan = useDayPlan(todayKey);
  const moduleEntry = useMemo(() => moduleCatalog.find(entry => entry.key === module), [module]);

  const matchingBlocks = useMemo(() => {
    if (!todayPlan?.activities) return [];
    return todayPlan.activities.filter(block => isBlockForModule(block, module));
  }, [todayPlan, module]);

  const handleToggleComplete = useCallback(
    (id: string) => {
      planActions.toggleDone(todayKey, id);
    },
    [todayKey]
  );

  if (matchingBlocks.length === 0) {
    return null;
  }

  const completedCount = matchingBlocks.filter(b => Boolean(b.done)).length;
  const accentColor = moduleEntry?.color ?? mobileTheme.colors.primary;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerTitleWrap}>
          <Ionicons name="sparkles" size={16} color={accentColor} />
          <Text accessibilityRole="header" style={styles.headerTitle}>
            {title}
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {completedCount}/{matchingBlocks.length} Tamamlandı
          </Text>
        </View>
      </View>

      <View style={styles.cardList}>
        {matchingBlocks.map(block => (
          <TodayPlanFocusCard
            key={block.id}
            block={block}
            todayKey={todayKey}
            moduleEntry={moduleEntry}
            onToggleComplete={handleToggleComplete}
          />
        ))}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.xs,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: mobileTheme.spacing.xxs,
    marginBottom: mobileTheme.spacing.xxs,
  },
  headerTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headerTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  cardList: {
    gap: mobileTheme.spacing.sm,
  },
  focusCard: {
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.surface,
  },
  focusTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    maxWidth: "65%",
  },
  categoryText: {
    ...mobileTheme.type.captionStrong,
  },
  timeRangeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  focusTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  metricRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metricText: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 4,
  },
  completeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minHeight: 36,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  completeBtnActive: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  completeBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  completeBtnTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
}));
