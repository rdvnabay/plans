import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { LAB_MONTH_NAMES, LAB_SHORT_MONTH_NAMES } from "../mockData";
import type { AgendaLabCategory, AgendaLabEvent, AgendaPrototypeProps } from "../types";

type HorizonRing = {
  key: string;
  title: string;
  subtitle: string;
  color: string;
  soft: string;
  items: AgendaLabEvent[];
};

export function ChronosRadarPrototype({
  events,
  selectedYear,
  selectedMonth,
  periodMode,
  onChangePeriodMode,
  onSelectMonth,
  onPrevMonth,
  onNextMonth,
  onToggleComplete,
}: AgendaPrototypeProps) {
  const [categoryFilter, setCategoryFilter] = useState<AgendaLabCategory>("all");
  const [viewMode, setViewMode] = useState<"timeline" | "grouped">("timeline");

  const periodEvents = useMemo(() => {
    const base =
      periodMode === "year"
        ? events.filter(e => e.year === selectedYear)
        : events.filter(e => e.year === selectedYear && e.month === selectedMonth);

    if (categoryFilter === "all") return base;
    return base.filter(e => e.category === categoryFilter);
  }, [events, periodMode, selectedYear, selectedMonth, categoryFilter]);

  const rings = useMemo<HorizonRing[]>(() => {
    const critical: AgendaLabEvent[] = [];
    const thisWeek: AgendaLabEvent[] = [];
    const later: AgendaLabEvent[] = [];
    const completed: AgendaLabEvent[] = [];

    periodEvents.forEach(ev => {
      if (ev.isCompleted) {
        completed.push(ev);
      } else if (ev.daysRemaining <= 3) {
        critical.push(ev);
      } else if (ev.daysRemaining <= 7) {
        thisWeek.push(ev);
      } else {
        later.push(ev);
      }
    });

    return [
      {
        key: "critical",
        title: "Kritik Viraj (72 Saat İçinde)",
        subtitle: "Acil aksiyon veya hazırlık gerektirenler",
        color: mobileTheme.colors.danger,
        soft: mobileTheme.colors.dangerSoft,
        items: critical,
      },
      {
        key: "week",
        title: "Bu Hafta Ufku (4–7 Gün)",
        subtitle: "Yaklaşan planlı ödemeler ve teslimler",
        color: mobileTheme.colors.warning,
        soft: mobileTheme.colors.warningSoft,
        items: thisWeek,
      },
      {
        key: "later",
        title: "İlerleyen Dönem (8+ Gün)",
        subtitle: "Ayın ve yılın ileri tarihli kayıtları",
        color: mobileTheme.colors.primary,
        soft: mobileTheme.colors.primarySoft,
        items: later,
      },
      {
        key: "done",
        title: "Tamamlananlar",
        subtitle: "Bu dönemde bitirilen kayıtlar",
        color: mobileTheme.colors.success,
        soft: mobileTheme.colors.successSoft,
        items: completed,
      },
    ].filter(r => r.items.length > 0);
  }, [periodEvents]);

  const areaGroups = useMemo(() => {
    const map = new Map<string, AgendaLabEvent[]>();
    periodEvents.forEach(ev => {
      const list = map.get(ev.areaTitle) ?? [];
      list.push(ev);
      map.set(ev.areaTitle, list);
    });
    return Array.from(map.entries());
  }, [periodEvents]);

  return (
    <View style={styles.container}>
      {/* Üst Dönem & 12 Ay Şerit Seçici */}
      <Card style={styles.periodCard}>
        <View style={styles.periodHeader}>
          <View style={styles.monthArrows}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Önceki ay"
              onPress={onPrevMonth}
              style={styles.arrowBtn}
            >
              <Ionicons name="chevron-back" size={16} color={mobileTheme.colors.text} />
            </Pressable>
            <Text style={styles.periodMainTitle}>
              {periodMode === "year"
                ? `${selectedYear} Yılı Tüm Yaklaşanlar`
                : `${LAB_MONTH_NAMES[selectedMonth]} ${selectedYear}`}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sonraki ay"
              onPress={onNextMonth}
              style={styles.arrowBtn}
            >
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.text} />
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => onChangePeriodMode(periodMode === "year" ? "month" : "year")}
            style={[styles.yearBadge, periodMode === "year" && styles.yearBadgeActive]}
          >
            <Text style={[styles.yearBadgeText, periodMode === "year" && styles.yearBadgeTextActive]}>
              {periodMode === "year" ? "Aylığa Dön" : `Tüm ${selectedYear}`}
            </Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthStrip}>
          {LAB_SHORT_MONTH_NAMES.map((mName, idx) => {
            const count = events.filter(e => e.year === selectedYear && e.month === idx).length;
            const isSelected = periodMode === "month" && selectedMonth === idx;
            return (
              <Pressable
                key={mName}
                accessibilityRole="button"
                onPress={() => {
                  onSelectMonth(idx);
                  onChangePeriodMode("month");
                }}
                style={[styles.monthPill, isSelected && styles.monthPillSelected]}
              >
                <Text style={[styles.monthPillText, isSelected && styles.monthPillTextSelected]}>{mName}</Text>
                {count > 0 && (
                  <View style={[styles.monthCountDot, isSelected && styles.monthCountDotSelected]}>
                    <Text style={[styles.monthCountDotText, isSelected && styles.monthCountDotTextSelected]}>
                      {count}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </Card>

      {/* Kategori Filtreleri + Sağda Akış/Alan İkon Seçici */}
      <View style={styles.controlsBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {(
            [
              { key: "all", label: "Tümü" },
              { key: "bill", label: "Fatura" },
              { key: "exam", label: "Sınav" },
              { key: "homework", label: "Ödev" },
              { key: "calendar", label: "Takvim" },
            ] as const
          ).map(c => {
            const active = categoryFilter === c.key;
            return (
              <Pressable
                key={c.key}
                accessibilityRole="button"
                onPress={() => setCategoryFilter(c.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.viewSwitch}>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="Akış görünümü"
            accessibilityState={{ selected: viewMode === "timeline" }}
            onPress={() => setViewMode("timeline")}
            style={[styles.viewOption, viewMode === "timeline" && styles.viewOptionSelected]}
          >
            <Ionicons
              name="time-outline"
              size={15}
              color={viewMode === "timeline" ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
            />
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="Alanlar görünümü"
            accessibilityState={{ selected: viewMode === "grouped" }}
            onPress={() => setViewMode("grouped")}
            style={[styles.viewOption, viewMode === "grouped" && styles.viewOptionSelected]}
          >
            <Ionicons
              name="grid-outline"
              size={15}
              color={viewMode === "grouped" ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {/* Zaman Ufku Halkaları (Akış) veya Alanlar */}
      {periodEvents.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>Bu dönemde gösterilecek yaklaşan etkinlik yok.</Text>
        </Card>
      ) : viewMode === "timeline" ? (
        <View style={styles.ringsWrapper}>
          {rings.map(ring => (
            <View key={ring.key} style={styles.ringSection}>
              <View style={styles.ringHeader}>
                <View style={[styles.ringBadge, { backgroundColor: ring.soft }]}>
                  <View style={[styles.ringDot, { backgroundColor: ring.color }]} />
                  <Text style={[styles.ringTitle, { color: ring.color }]}>{ring.title}</Text>
                </View>
                <Text style={styles.ringCount}>{ring.items.length} kayıt</Text>
              </View>

              <View style={styles.spineContainer}>
                {ring.items.map((item, idx) => {
                  const isLast = idx === ring.items.length - 1;
                  return (
                    <View key={item.id} style={styles.spineRow}>
                      <View style={styles.spineLeft}>
                        <View style={[styles.spineNode, { borderColor: ring.color }]}>
                          {item.isCompleted && (
                            <Ionicons name="checkmark" size={11} color={mobileTheme.colors.success} />
                          )}
                        </View>
                        {!isLast && <View style={styles.spineLine} />}
                      </View>

                      <Pressable
                        onPress={() => onToggleComplete(item.id)}
                        style={[styles.spineCard, item.isCompleted && styles.spineCardDone]}
                      >
                        <View style={styles.spineCardTop}>
                          <View style={styles.catTagRow}>
                            <Ionicons name={item.icon} size={14} color={ring.color} />
                            <Text style={styles.catTagText}>
                              {item.categoryLabel} · {item.dateLabel} ({item.timeLabel})
                            </Text>
                          </View>
                          <Text style={[styles.countdownBadge, { color: ring.color }]}>
                            {item.isCompleted ? "Tamamlandı" : item.remainingLabel}
                          </Text>
                        </View>

                        <Text style={[styles.spineCardTitle, item.isCompleted && styles.textStrike]}>{item.title}</Text>
                        <View style={styles.spineCardFooter}>
                          <Text style={styles.spineCardSub} numberOfLines={1}>
                            {item.subtitle}
                          </Text>
                          {item.amount !== undefined && (
                            <Text style={styles.amountBadge}>{item.amount.toLocaleString("tr-TR")} ₺</Text>
                          )}
                        </View>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.ringsWrapper}>
          {areaGroups.map(([areaName, items]) => (
            <Card key={areaName} style={styles.areaGroupCard}>
              <View style={styles.areaGroupHeader}>
                <Text style={styles.areaGroupTitle}>{areaName}</Text>
                <Text style={styles.ringCount}>{items.length} kayıt</Text>
              </View>
              {items.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => onToggleComplete(item.id)}
                  style={[styles.areaItemRow, item.isCompleted && styles.spineCardDone]}
                >
                  <Ionicons
                    name={item.isCompleted ? "checkmark-circle" : item.icon}
                    size={18}
                    color={item.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
                  />
                  <View style={styles.areaItemMain}>
                    <Text style={[styles.spineCardTitle, item.isCompleted && styles.textStrike]}>{item.title}</Text>
                    <Text style={styles.spineCardSub}>
                      {item.dateLabel} · {item.remainingLabel}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </Card>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.sm,
  },
  periodCard: {
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.sm,
  },
  periodHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthArrows: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  periodMainTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  yearBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  yearBadgeActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  yearBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  yearBadgeTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  monthStrip: {
    gap: 6,
    paddingVertical: 2,
  },
  monthPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  monthPillSelected: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  monthPillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  monthPillTextSelected: {
    color: mobileTheme.colors.onPrimary,
  },
  monthCountDot: {
    paddingHorizontal: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  monthCountDotSelected: {
    backgroundColor: mobileTheme.colors.onPrimaryOverlay,
  },
  monthCountDotText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  monthCountDotTextSelected: {
    color: mobileTheme.colors.onPrimary,
  },
  controlsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  chipsRow: {
    gap: 6,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  chipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  chipText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  chipTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  viewSwitch: {
    flexDirection: "row",
    alignItems: "center",
    padding: 3,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  viewOption: {
    width: 32,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
  },
  viewOptionSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  ringsWrapper: {
    gap: mobileTheme.spacing.md,
  },
  ringSection: {
    gap: 8,
  },
  ringHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ringBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  ringDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  ringTitle: {
    ...mobileTheme.type.captionStrong,
  },
  ringCount: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  spineContainer: {
    paddingLeft: 4,
  },
  spineRow: {
    flexDirection: "row",
    gap: 10,
  },
  spineLeft: {
    alignItems: "center",
    width: 18,
  },
  spineNode: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  spineLine: {
    flex: 1,
    width: 2,
    backgroundColor: mobileTheme.colors.border,
    marginVertical: 2,
  },
  spineCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: 10,
    marginBottom: 8,
    gap: 4,
  },
  spineCardDone: {
    opacity: 0.55,
  },
  spineCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  catTagText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  countdownBadge: {
    ...mobileTheme.type.captionStrong,
  },
  spineCardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  textStrike: {
    textDecorationLine: "line-through",
  },
  spineCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  spineCardSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    flex: 1,
  },
  amountBadge: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
    fontVariant: ["tabular-nums"],
  },
  areaGroupCard: {
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  areaGroupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  areaGroupTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  areaItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  areaItemMain: {
    flex: 1,
  },
  emptyCard: {
    padding: mobileTheme.spacing.md,
    alignItems: "center",
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
}));
