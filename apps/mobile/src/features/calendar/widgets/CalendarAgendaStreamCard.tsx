import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { PlanBlock } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import type { CalendarDomain } from "@/features/calendar/widgets/CalendarCategoryFilterCard";
import { useDayPlan } from "@/features/plan";
import { mobileTheme, themedStyles } from "@/theme";

type CalendarAgendaStreamCardProps = {
  dateKey: string;
  dateLabel: string;
  filterDomain: CalendarDomain;
  onAddPlan: () => void;
  onSelectBlock?: (block: PlanBlock) => void;
  onToggleDone?: (block: PlanBlock) => void;
};

export function matchDomain(block: PlanBlock, domain: CalendarDomain): boolean {
  if (domain === "all") return true;
  const mod = block.link?.module;
  const cat = (block.category || "").toLowerCase();

  if (domain === "exam") {
    return mod === "exams" || cat.includes("sınav") || cat.includes("ders") || cat.includes("exam");
  }
  if (domain === "sports") {
    return mod === "sports" || cat.includes("spor") || cat.includes("fitness") || cat.includes("koşu");
  }
  if (domain === "books") {
    return mod === "library" || cat.includes("kitap") || cat.includes("okuma") || cat.includes("book");
  }
  if (domain === "work") {
    return (
      cat.includes("çalışma") ||
      cat.includes("work") ||
      cat.includes("proje") ||
      cat.includes("odak") ||
      cat.includes("iş")
    );
  }
  return true;
}

export function getBlockDomain(block: PlanBlock): { domain: CalendarDomain; label: string } {
  const mod = block.link?.module;
  const cat = (block.category || "").toLowerCase();

  if (mod === "exams" || cat.includes("sınav") || cat.includes("ders")) {
    return { domain: "exam", label: block.category || "Sınav" };
  }
  if (mod === "sports" || cat.includes("spor") || cat.includes("fitness")) {
    return { domain: "sports", label: block.category || "Spor" };
  }
  if (mod === "library" || cat.includes("kitap") || cat.includes("okuma")) {
    return { domain: "books", label: block.category || "Kitap" };
  }
  if (cat.includes("çalışma") || cat.includes("iş") || cat.includes("proje") || cat.includes("odak")) {
    return { domain: "work", label: block.category || "Çalışma" };
  }
  return { domain: "all", label: block.category || "Genel" };
}

function getDomainColor(domain: CalendarDomain) {
  switch (domain) {
    case "exam":
      return mobileTheme.colors.primary;
    case "sports":
      return mobileTheme.colors.success;
    case "books":
      return mobileTheme.colors.accent;
    case "work":
      return mobileTheme.colors.warning;
    default:
      return mobileTheme.colors.textSecondary;
  }
}

function formatBlockTime(block: PlanBlock): string {
  if (block.start && block.end) {
    return `${block.start} - ${block.end}`;
  }
  if (block.start) {
    return block.start;
  }
  return "Gün içi";
}

export function CalendarAgendaStreamCard({
  dateKey,
  dateLabel,
  filterDomain,
  onAddPlan,
  onSelectBlock,
  onToggleDone,
}: CalendarAgendaStreamCardProps) {
  const plan = useDayPlan(dateKey);
  const blocks = useMemo(() => plan?.activities ?? [], [plan?.activities]);

  const filteredBlocks = useMemo(() => {
    if (filterDomain === "all") return blocks;
    return blocks.filter(block => matchDomain(block, filterDomain));
  }, [blocks, filterDomain]);

  const sortedBlocks = useMemo(() => {
    return [...filteredBlocks].sort((a, b) => {
      if (a.start && b.start) return a.start.localeCompare(b.start);
      if (a.start && !b.start) return -1;
      if (!a.start && b.start) return 1;
      return 0;
    });
  }, [filteredBlocks]);

  return (
    <Card style={styles.card}>
      {/* Başlık Satırı */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="list-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.headerTextGroup}>
            <Text style={styles.cardTitle}>Günün Ajandası</Text>
            <Text style={styles.cardSubtitle}>{dateLabel}</Text>
          </View>
        </View>

        <View style={styles.headerRightActions}>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{sortedBlocks.length} Etkinlik</Text>
          </View>
          <Pressable
            hitSlop={8}
            onPress={onAddPlan}
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Bu tarihe etkinlik ekle"
          >
            <Ionicons name="add" size={18} color={mobileTheme.colors.primary} />
          </Pressable>
        </View>
      </View>

      {/* Ajanda Listesi */}
      <View style={styles.agendaList}>
        {sortedBlocks.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={32} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyText}>
              {filterDomain === "all"
                ? "Bu tarihe ait henüz bir etkinlik yok."
                : "Bu filtreye uygun etkinlik bulunamadı."}
            </Text>
            <Pressable
              onPress={onAddPlan}
              style={({ pressed }) => [styles.emptyAddBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Bu tarihe etkinlik ekle"
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.emptyAddBtnText}>Etkinlik Ekle</Text>
            </Pressable>
          </View>
        ) : (
          sortedBlocks.map(item => {
            const isDone = Boolean(item.done);
            const { domain, label: domainLabel } = getBlockDomain(item);
            const domainColor = getDomainColor(domain);
            const timeText = formatBlockTime(item);

            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectBlock?.(item)}
                style={({ pressed }) => [styles.agendaItemRow, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`${item.title}, ${timeText}, ${isDone ? "Tamamlandı" : "Tamamlanmadı"}`}
              >
                {/* Sol Zaman Çizgisi */}
                <View style={styles.timelineCol}>
                  <View
                    style={[styles.statusDot, { backgroundColor: isDone ? mobileTheme.colors.success : domainColor }]}
                  />
                  <View style={styles.timelineLine} />
                </View>

                {/* Etkinlik Detayı */}
                <View style={styles.contentCol}>
                  <View style={styles.metaRow}>
                    <Text style={styles.timeText}>{timeText}</Text>
                    <View style={styles.domainBadge}>
                      <Text style={[styles.domainText, { color: domainColor }]}>{domainLabel}</Text>
                    </View>
                  </View>

                  <Text numberOfLines={2} style={[styles.itemTitle, isDone && styles.itemTitleDone]}>
                    {item.title}
                  </Text>
                </View>

                {/* Tamamlandı İkonu / Butonu */}
                <Pressable
                  hitSlop={8}
                  onPress={() => onToggleDone?.(item)}
                  style={styles.checkCol}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isDone }}
                  accessibilityLabel={isDone ? "Tamamlanmadı olarak işaretle" : "Tamamlandı olarak işaretle"}
                >
                  <Ionicons
                    name={isDone ? "checkmark-circle" : "ellipse-outline"}
                    size={22}
                    color={isDone ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                  />
                </Pressable>
              </Pressable>
            );
          })
        )}
      </View>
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
  headerTextGroup: {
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
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  headerRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  countBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  countText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  agendaList: {
    gap: 10,
  },
  agendaItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 12,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  timelineCol: {
    alignItems: "center",
    paddingTop: 3,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: mobileTheme.colors.border,
    marginTop: 4,
  },
  contentCol: {
    flex: 1,
    gap: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  domainBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surface,
  },
  domainText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
  },
  itemTitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  itemTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  checkCol: {
    paddingTop: 2,
    paddingLeft: 4,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 10,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  emptyAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  emptyAddBtnText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
