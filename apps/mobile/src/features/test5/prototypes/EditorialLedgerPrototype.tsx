import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { LAB_MONTH_NAMES, LAB_SHORT_MONTH_NAMES } from "../mockData";
import type { AgendaLabCategory, AgendaLabEvent, AgendaPrototypeProps } from "../types";

export function EditorialLedgerPrototype({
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

  // Aynı güne ait kayıtları tipografik sol sütun altında grupla
  const dayLedgerRows = useMemo(() => {
    const map = new Map<string, { day: number; weekday: string; monthName: string; items: AgendaLabEvent[] }>();
    periodEvents.forEach(ev => {
      const key = `${ev.year}-${ev.month}-${ev.day}`;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(ev);
      } else {
        map.set(key, {
          day: ev.day,
          weekday: ev.weekdayShort,
          monthName: LAB_SHORT_MONTH_NAMES[ev.month]?.toUpperCase() ?? "",
          items: [ev],
        });
      }
    });
    return Array.from(map.values());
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
      {/* Üst Yıllık Spark-Bar & Ay Gezgini */}
      <Card style={styles.sparkCard}>
        <View style={styles.topRow}>
          <View style={styles.navLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Önceki ay"
              onPress={onPrevMonth}
              style={styles.miniNavBtn}
            >
              <Ionicons name="chevron-back" size={16} color={mobileTheme.colors.text} />
            </Pressable>
            <Text style={styles.ledgerHeading}>
              {periodMode === "year"
                ? `${selectedYear} Yıllık Defter`
                : `${LAB_MONTH_NAMES[selectedMonth]} ${selectedYear}`}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sonraki ay"
              onPress={onNextMonth}
              style={styles.miniNavBtn}
            >
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.text} />
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => onChangePeriodMode(periodMode === "year" ? "month" : "year")}
            style={[styles.yearChip, periodMode === "year" && styles.yearChipActive]}
          >
            <Text style={[styles.yearChipText, periodMode === "year" && styles.yearChipTextActive]}>
              {periodMode === "year" ? "Aylık" : `Tüm ${selectedYear}`}
            </Text>
          </Pressable>
        </View>

        {/* 12 Aylık Spark-Bar (Her zaman görünür, tek dokunuşla ay değiştirir) */}
        <View style={styles.sparkBarRow}>
          {LAB_SHORT_MONTH_NAMES.map((mShort, idx) => {
            const count = events.filter(e => e.year === selectedYear && e.month === idx).length;
            const isSelected = periodMode === "month" && selectedMonth === idx;
            const barHeight = Math.max(6, Math.min(28, count * 5));

            return (
              <Pressable
                key={mShort}
                accessibilityRole="button"
                accessibilityLabel={`${LAB_MONTH_NAMES[idx]}, ${count} kayıt`}
                onPress={() => {
                  onSelectMonth(idx);
                  onChangePeriodMode("month");
                }}
                style={[styles.sparkCol, isSelected && styles.sparkColSelected]}
              >
                <View style={styles.sparkTrack}>
                  <View
                    style={[
                      styles.sparkFill,
                      { height: barHeight },
                      count > 0 && styles.sparkFillActive,
                      isSelected && styles.sparkFillSelected,
                    ]}
                  />
                </View>
                <Text style={[styles.sparkLabel, isSelected && styles.sparkLabelSelected]}>{mShort}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Kategori Filtreleri + Sağda Akış/Alan İkon Seçici */}
      <View style={styles.toolbar}>
        <View style={styles.filterPills}>
          {(
            [
              { key: "all", label: "Tümü" },
              { key: "bill", label: "Fatura" },
              { key: "exam", label: "Sınav" },
              { key: "homework", label: "Ödev" },
              { key: "calendar", label: "Takvim" },
            ] as const
          ).map(f => {
            const active = categoryFilter === f.key;
            return (
              <Pressable
                key={f.key}
                accessibilityRole="button"
                onPress={() => setCategoryFilter(f.key)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>{f.label}</Text>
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

      {/* Editoryal Ajanda Defteri */}
      <Card style={styles.ledgerSheet}>
        {periodEvents.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Bu dönemde ajanda defterinde kayıt yok.</Text>
          </View>
        ) : viewMode === "timeline" ? (
          dayLedgerRows.map((row, rIdx) => (
            <View
              key={`${row.monthName}-${row.day}`}
              style={[styles.ledgerDayRow, rIdx > 0 && styles.ledgerDayRowBorder]}
            >
              {/* Sol Sütun: Tipografik Gün & Haftanın Günü */}
              <View style={styles.dayCol}>
                <Text style={styles.dayColBig}>{String(row.day).padStart(2, "0")}</Text>
                <Text style={styles.dayColSub}>{periodMode === "year" ? row.monthName : row.weekday}</Text>
              </View>

              {/* Sağ Sütun: O Günün Kayıtları */}
              <View style={styles.entriesCol}>
                {row.items.map((item, iIdx) => (
                  <Pressable
                    key={item.id}
                    onPress={() => onToggleComplete(item.id)}
                    style={[styles.entryRow, iIdx > 0 && styles.entryRowDivider, item.isCompleted && styles.entryDone]}
                  >
                    <Ionicons
                      name={item.isCompleted ? "checkmark-circle" : "ellipse-outline"}
                      size={17}
                      color={item.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
                    />
                    <View style={styles.entryCenter}>
                      <Text style={[styles.entryTitle, item.isCompleted && styles.entryTitleDone]} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.entryMeta} numberOfLines={1}>
                        {item.timeLabel} · {item.categoryLabel} · {item.subtitle}
                      </Text>
                    </View>
                    <View style={styles.entryRight}>
                      {item.amount !== undefined && (
                        <Text style={styles.entryAmount}>{item.amount.toLocaleString("tr-TR")} ₺</Text>
                      )}
                      <Text
                        style={[
                          styles.entryRemaining,
                          item.urgency === "critical" && !item.isCompleted && styles.entryUrgent,
                        ]}
                      >
                        {item.isCompleted ? "Bitti" : item.remainingLabel}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        ) : (
          areaGroups.map(([areaName, list], aIdx) => (
            <View key={areaName} style={[styles.areaLedgerGroup, aIdx > 0 && styles.ledgerDayRowBorder]}>
              <Text style={styles.areaLedgerTitle}>
                {areaName.toUpperCase()} ({list.length})
              </Text>
              {list.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => onToggleComplete(item.id)}
                  style={[styles.entryRow, item.isCompleted && styles.entryDone]}
                >
                  <Ionicons
                    name={item.isCompleted ? "checkmark-circle" : item.icon}
                    size={16}
                    color={item.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
                  />
                  <Text
                    style={[styles.entryTitle, { flex: 1 }, item.isCompleted && styles.entryTitleDone]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.entryRemaining}>{item.dateLabel}</Text>
                </Pressable>
              ))}
            </View>
          ))
        )}
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.sm,
  },
  sparkCard: {
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  miniNavBtn: {
    width: 30,
    height: 30,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  ledgerHeading: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  yearChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  yearChipActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  yearChipText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  yearChipTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  sparkBarRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 4,
    paddingHorizontal: 2,
  },
  sparkCol: {
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 3,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.xs,
  },
  sparkColSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  sparkTrack: {
    height: 28,
    width: 10,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  sparkFill: {
    width: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.border,
  },
  sparkFillActive: {
    backgroundColor: mobileTheme.colors.textMuted,
  },
  sparkFillSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  sparkLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  sparkLabelSelected: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  filterPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    flex: 1,
  },
  pill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  pillActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  pillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  pillTextActive: {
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
  ledgerSheet: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  ledgerDayRow: {
    flexDirection: "row",
    paddingVertical: 10,
    gap: 12,
  },
  ledgerDayRowBorder: {
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  dayCol: {
    width: 44,
    alignItems: "center",
    paddingTop: 2,
  },
  dayColBig: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  dayColSub: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  entriesCol: {
    flex: 1,
    gap: 8,
  },
  entryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 2,
  },
  entryRowDivider: {
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    paddingTop: 8,
  },
  entryDone: {
    opacity: 0.5,
  },
  entryCenter: {
    flex: 1,
    gap: 1,
  },
  entryTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  entryTitleDone: {
    textDecorationLine: "line-through",
  },
  entryMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  entryRight: {
    alignItems: "flex-end",
    gap: 1,
  },
  entryAmount: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
  },
  entryRemaining: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  entryUrgent: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.danger,
  },
  areaLedgerGroup: {
    paddingVertical: 10,
    gap: 6,
  },
  areaLedgerTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    marginBottom: 2,
  },
  emptyBox: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
}));
