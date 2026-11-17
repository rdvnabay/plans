import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { LAB_MONTH_NAMES } from "../mockData";
import type { AgendaLabCategory, AgendaLabEvent, AgendaPrototypeProps } from "../types";

const WEEK_BUCKETS: { week: 1 | 2 | 3 | 4; label: string; range: string }[] = [
  { week: 1, label: "1. Hafta", range: "1–7" },
  { week: 2, label: "2. Hafta", range: "8–14" },
  { week: 3, label: "3. Hafta", range: "15–21" },
  { week: 4, label: "4. Hafta", range: "22–31" },
];

export function WeeklySwimlanesPrototype({
  events,
  selectedYear,
  selectedMonth,
  periodMode,
  onChangePeriodMode,
  onPrevMonth,
  onNextMonth,
  onToggleComplete,
}: AgendaPrototypeProps) {
  const [selectedWeek, setSelectedWeek] = useState<1 | 2 | 3 | 4 | "all">("all");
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

  const visibleEvents = useMemo(() => {
    if (periodMode === "year" || selectedWeek === "all") return periodEvents;
    return periodEvents.filter(e => e.weekOfMonth === selectedWeek);
  }, [periodEvents, periodMode, selectedWeek]);

  const swimlanes = useMemo(() => {
    if (periodMode === "year") {
      // Yıllık modda aylara göre kulvarlar
      const map = new Map<number, AgendaLabEvent[]>();
      visibleEvents.forEach(ev => {
        const list = map.get(ev.month) ?? [];
        list.push(ev);
        map.set(ev.month, list);
      });
      return Array.from(map.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([mIdx, items]) => ({
          id: `month-${mIdx}`,
          title: `${LAB_MONTH_NAMES[mIdx]} ${selectedYear}`,
          subtitle: `${items.filter(i => !i.isCompleted).length} aktif · ${items.filter(i => i.isCompleted).length} tamamlandı`,
          items,
        }));
    }

    return WEEK_BUCKETS.map(b => {
      const items = visibleEvents.filter(e => e.weekOfMonth === b.week);
      return {
        id: `week-${b.week}`,
        title: `${b.label} (${b.range} ${LAB_MONTH_NAMES[selectedMonth]})`,
        subtitle: `${items.filter(i => !i.isCompleted).length} yaklaşan`,
        items,
      };
    }).filter(lane => lane.items.length > 0);
  }, [visibleEvents, periodMode, selectedYear, selectedMonth]);

  const areaGroups = useMemo(() => {
    const map = new Map<string, AgendaLabEvent[]>();
    visibleEvents.forEach(ev => {
      const list = map.get(ev.areaTitle) ?? [];
      list.push(ev);
      map.set(ev.areaTitle, list);
    });
    return Array.from(map.entries());
  }, [visibleEvents]);

  return (
    <View style={styles.container}>
      {/* Üst Dönem & Haftalık Kulvar Seçici Kartı */}
      <Card style={styles.headerCard}>
        <View style={styles.topRow}>
          <View style={styles.monthStepper}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Önceki ay"
              onPress={onPrevMonth}
              style={styles.stepBtn}
            >
              <Ionicons name="chevron-back" size={16} color={mobileTheme.colors.text} />
            </Pressable>
            <Text style={styles.monthLabel}>
              {periodMode === "year"
                ? `${selectedYear} Yıllık Kulvarlar`
                : `${LAB_MONTH_NAMES[selectedMonth]} ${selectedYear}`}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sonraki ay"
              onPress={onNextMonth}
              style={styles.stepBtn}
            >
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.text} />
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => onChangePeriodMode(periodMode === "year" ? "month" : "year")}
            style={[styles.yearPill, periodMode === "year" && styles.yearPillActive]}
          >
            <Text style={[styles.yearPillText, periodMode === "year" && styles.yearPillTextActive]}>
              {periodMode === "year" ? "Aylık Kulvar" : `${selectedYear} Yılı`}
            </Text>
          </Pressable>
        </View>

        {periodMode === "month" && (
          <View style={styles.weekBucketsRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedWeek("all")}
              style={[styles.weekBox, selectedWeek === "all" && styles.weekBoxActive]}
            >
              <Text style={[styles.weekBoxTitle, selectedWeek === "all" && styles.weekBoxTitleActive]}>Tüm Ay</Text>
              <Text style={[styles.weekBoxSub, selectedWeek === "all" && styles.weekBoxSubActive]}>
                {periodEvents.length} kayıt
              </Text>
            </Pressable>

            {WEEK_BUCKETS.map(b => {
              const count = periodEvents.filter(e => e.weekOfMonth === b.week).length;
              const isSelected = selectedWeek === b.week;
              return (
                <Pressable
                  key={b.week}
                  accessibilityRole="button"
                  onPress={() => setSelectedWeek(prev => (prev === b.week ? "all" : b.week))}
                  style={[styles.weekBox, isSelected && styles.weekBoxActive]}
                >
                  <Text style={[styles.weekBoxTitle, isSelected && styles.weekBoxTitleActive]}>{b.label}</Text>
                  <Text style={[styles.weekBoxSub, isSelected && styles.weekBoxSubActive]}>{count} kayıt</Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </Card>

      {/* Tek Satır Kategori Çipleri + Sağda İkon Görünüm Seçici (Önce Akış, Sonra Alanlar) */}
      <View style={styles.filterHeaderRow}>
        <View style={styles.chipsWrap}>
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
        </View>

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

      {/* Kulvarlar (Akış) veya Alanlar */}
      {visibleEvents.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>Seçili hafta/dönem kulvarında kayıt bulunmuyor.</Text>
        </Card>
      ) : viewMode === "timeline" ? (
        <View style={styles.lanesContainer}>
          {swimlanes.map(lane => (
            <View key={lane.id} style={styles.laneBlock}>
              <View style={styles.laneHeader}>
                <Text style={styles.laneTitle}>{lane.title}</Text>
                <Text style={styles.laneSub}>{lane.subtitle}</Text>
              </View>

              <View style={styles.laneCards}>
                {lane.items.map(item => (
                  <Pressable
                    key={item.id}
                    onPress={() => onToggleComplete(item.id)}
                    style={[styles.laneCard, item.isCompleted && styles.laneCardDone]}
                  >
                    <View style={styles.laneIconBox}>
                      <Ionicons
                        name={item.isCompleted ? "checkmark-circle" : item.icon}
                        size={18}
                        color={item.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
                      />
                    </View>
                    <View style={styles.laneCardMain}>
                      <Text
                        style={[styles.laneCardTitle, item.isCompleted && styles.laneCardTitleDone]}
                        numberOfLines={1}
                      >
                        {item.title}
                      </Text>
                      <Text style={styles.laneCardMeta} numberOfLines={1}>
                        {item.dateLabel} ({item.weekdayShort}) · {item.categoryLabel}
                      </Text>
                    </View>
                    <View style={styles.laneCardRight}>
                      {item.amount !== undefined && (
                        <Text style={styles.laneAmount}>{item.amount.toLocaleString("tr-TR")} ₺</Text>
                      )}
                      <Text style={styles.laneRemaining}>{item.isCompleted ? "Bitti" : item.remainingLabel}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.lanesContainer}>
          {areaGroups.map(([areaName, items]) => (
            <View key={areaName} style={styles.laneBlock}>
              <View style={styles.laneHeader}>
                <Text style={styles.laneTitle}>{areaName}</Text>
                <Text style={styles.laneSub}>{items.length} kayıt</Text>
              </View>
              <View style={styles.laneCards}>
                {items.map(item => (
                  <Pressable
                    key={item.id}
                    onPress={() => onToggleComplete(item.id)}
                    style={[styles.laneCard, item.isCompleted && styles.laneCardDone]}
                  >
                    <Ionicons
                      name={item.isCompleted ? "checkmark-circle" : item.icon}
                      size={18}
                      color={item.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
                    />
                    <View style={styles.laneCardMain}>
                      <Text style={[styles.laneCardTitle, item.isCompleted && styles.laneCardTitleDone]}>
                        {item.title}
                      </Text>
                      <Text style={styles.laneCardMeta}>
                        {item.dateLabel} · {item.remainingLabel}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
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
  headerCard: {
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.sm,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthStepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  monthLabel: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  yearPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  yearPillActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  yearPillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  yearPillTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  weekBucketsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  weekBox: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    gap: 2,
  },
  weekBoxActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  weekBoxTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  weekBoxTitleActive: {
    color: mobileTheme.colors.onPrimary,
  },
  weekBoxSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  weekBoxSubActive: {
    color: mobileTheme.colors.onPrimary,
  },
  filterHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    flex: 1,
  },
  chip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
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
  lanesContainer: {
    gap: mobileTheme.spacing.md,
  },
  laneBlock: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  laneHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  laneTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  laneSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
  },
  laneCards: {
    gap: 6,
  },
  laneCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  laneCardDone: {
    opacity: 0.55,
  },
  laneIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  laneCardMain: {
    flex: 1,
    gap: 2,
  },
  laneCardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  laneCardTitleDone: {
    textDecorationLine: "line-through",
  },
  laneCardMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  laneCardRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  laneAmount: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
  },
  laneRemaining: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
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
