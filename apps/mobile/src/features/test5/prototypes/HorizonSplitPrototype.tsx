import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { LAB_MONTH_NAMES, LAB_SHORT_MONTH_NAMES } from "../mockData";
import type { AgendaLabCategory, AgendaLabEvent, AgendaPrototypeProps } from "../types";

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export function HorizonSplitPrototype({
  events,
  selectedYear,
  selectedMonth,
  periodMode,
  onChangePeriodMode,
  onSelectMonth,
  onPrevMonth,
  onNextMonth,
  onResetToCurrentMonth,
  onToggleComplete,
}: AgendaPrototypeProps) {
  const now = new Date();
  const isCurrentMonth = selectedYear === now.getFullYear() && selectedMonth === now.getMonth();

  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [calendarCollapsed, setCalendarCollapsed] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<AgendaLabCategory>("all");
  const [viewMode, setViewMode] = useState<"timeline" | "grouped">("timeline");

  const monthEvents = useMemo(
    () => events.filter(e => e.year === selectedYear && e.month === selectedMonth),
    [events, selectedYear, selectedMonth]
  );

  const yearEvents = useMemo(() => events.filter(e => e.year === selectedYear), [events, selectedYear]);

  // Ayın günlerini ve her gündeki etkinlikleri hesapla
  const calendarCells = useMemo(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const firstDayJs = new Date(selectedYear, selectedMonth, 1).getDay(); // 0=Paz..6=Cmt
    const leadingEmpty = (firstDayJs + 6) % 7; // Pazartesi=0 başlangıçlı

    const cells: { day: number | null; items: AgendaLabEvent[] }[] = [];
    for (let i = 0; i < leadingEmpty; i++) {
      cells.push({ day: null, items: [] });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dayItems = monthEvents.filter(e => e.day === d);
      cells.push({ day: d, items: dayItems });
    }
    return cells;
  }, [selectedYear, selectedMonth, monthEvents]);

  const baseEvents = useMemo(() => {
    if (periodMode === "year") return yearEvents;
    if (selectedDay !== null) {
      return monthEvents.filter(e => e.day === selectedDay);
    }
    return monthEvents;
  }, [periodMode, yearEvents, monthEvents, selectedDay]);

  const visibleEvents = useMemo(() => {
    if (categoryFilter === "all") return baseEvents;
    return baseEvents.filter(e => e.category === categoryFilter);
  }, [baseEvents, categoryFilter]);

  const groupedByArea = useMemo(() => {
    const groups = new Map<string, AgendaLabEvent[]>();
    visibleEvents.forEach(item => {
      const existing = groups.get(item.areaTitle) ?? [];
      existing.push(item);
      groups.set(item.areaTitle, existing);
    });
    return Array.from(groups.entries());
  }, [visibleEvents]);

  const getDotColor = (cat: AgendaLabEvent["category"]) => {
    switch (cat) {
      case "bill":
        return mobileTheme.colors.warning;
      case "exam":
        return mobileTheme.colors.danger;
      case "homework":
        return mobileTheme.colors.info;
      default:
        return mobileTheme.colors.primary;
    }
  };

  return (
    <View style={styles.container}>
      {/* Üst Takvim & Dönem Kartı */}
      <Card style={styles.topCard}>
        <View style={styles.topBar}>
          <View style={styles.monthNavGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Önceki ay"
              onPress={() => {
                setSelectedDay(null);
                onPrevMonth();
              }}
              style={styles.iconBtn}
            >
              <Ionicons name="chevron-back" size={18} color={mobileTheme.colors.text} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setSelectedDay(null);
                onResetToCurrentMonth();
              }}
              style={styles.monthTitleWrap}
            >
              <Text style={styles.monthTitle}>
                {periodMode === "month"
                  ? `${LAB_MONTH_NAMES[selectedMonth]} ${selectedYear}`
                  : `${selectedYear} Yıllık Radar`}
              </Text>
              {!isCurrentMonth && periodMode === "month" && <Text style={styles.jumpCurrentText}>Bu aya dön</Text>}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sonraki ay"
              onPress={() => {
                setSelectedDay(null);
                onNextMonth();
              }}
              style={styles.iconBtn}
            >
              <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.text} />
            </Pressable>
          </View>

          <View style={styles.rightControls}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setSelectedDay(null);
                onChangePeriodMode(periodMode === "month" ? "year" : "month");
              }}
              style={[styles.yearTogglePill, periodMode === "year" && styles.yearTogglePillActive]}
            >
              <Ionicons
                name="albums-outline"
                size={13}
                color={periodMode === "year" ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
              />
              <Text style={[styles.yearToggleText, periodMode === "year" && styles.yearToggleTextActive]}>
                {periodMode === "year" ? "Aylık" : `${selectedYear} Yılı`}
              </Text>
            </Pressable>

            {periodMode === "month" && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={calendarCollapsed ? "Takvimi aç" : "Takvimi daralt"}
                onPress={() => setCalendarCollapsed(v => !v)}
                style={styles.collapseBtn}
              >
                <Ionicons
                  name={calendarCollapsed ? "chevron-down" : "chevron-up"}
                  size={16}
                  color={mobileTheme.colors.textSecondary}
                />
              </Pressable>
            )}
          </View>
        </View>

        {periodMode === "month" && !calendarCollapsed && (
          <View style={styles.calendarWrap}>
            {/* Haftanın Günleri */}
            <View style={styles.weekdayRow}>
              {WEEKDAYS.map(w => (
                <Text key={w} style={styles.weekdayLabel}>
                  {w}
                </Text>
              ))}
            </View>

            {/* Gün Hücreleri */}
            <View style={styles.daysGrid}>
              {calendarCells.map((cell, idx) => {
                if (cell.day === null) {
                  return <View key={`empty-${idx}`} style={styles.dayCell} />;
                }
                const isSelected = selectedDay === cell.day;
                const isTodayCell = isCurrentMonth && cell.day === now.getDate();
                const hasItems = cell.items.length > 0;

                return (
                  <Pressable
                    key={`day-${cell.day}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${cell.day} ${LAB_MONTH_NAMES[selectedMonth]}, ${cell.items.length} kayıt`}
                    onPress={() => setSelectedDay(prev => (prev === cell.day ? null : cell.day))}
                    style={[
                      styles.dayCell,
                      hasItems && styles.dayCellWithEvents,
                      isTodayCell && styles.dayCellToday,
                      isSelected && styles.dayCellSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNumber,
                        hasItems && styles.dayNumberHasEvents,
                        isTodayCell && styles.dayNumberToday,
                        isSelected && styles.dayNumberSelected,
                      ]}
                    >
                      {cell.day}
                    </Text>

                    <View style={styles.dotsRow}>
                      {cell.items.slice(0, 3).map(ev => (
                        <View
                          key={ev.id}
                          style={[
                            styles.dot,
                            {
                              backgroundColor: isSelected ? mobileTheme.colors.onPrimary : getDotColor(ev.category),
                            },
                          ]}
                        />
                      ))}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {selectedDay !== null && (
              <View style={styles.selectedDayBanner}>
                <Text style={styles.selectedDayBannerText}>
                  {selectedDay} {LAB_MONTH_NAMES[selectedMonth]} günü filtreleniyor
                </Text>
                <Pressable onPress={() => setSelectedDay(null)}>
                  <Text style={styles.clearDayText}>Tüm Ayı Göster</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}

        {periodMode === "year" && (
          <View style={styles.yearHeatmapGrid}>
            {LAB_SHORT_MONTH_NAMES.map((shortName, mIdx) => {
              const mItems = yearEvents.filter(e => e.month === mIdx);
              const pendingCount = mItems.filter(e => !e.isCompleted).length;
              const isCur = selectedYear === now.getFullYear() && mIdx === now.getMonth();
              return (
                <Pressable
                  key={shortName}
                  accessibilityRole="button"
                  onPress={() => {
                    onSelectMonth(mIdx);
                    onChangePeriodMode("month");
                  }}
                  style={[
                    styles.yearMonthBox,
                    mItems.length > 0 && styles.yearMonthBoxActive,
                    isCur && styles.yearMonthBoxCurrent,
                  ]}
                >
                  <View style={styles.yearMonthTop}>
                    <Text style={[styles.yearMonthName, isCur && styles.yearMonthNameCurrent]}>{shortName}</Text>
                    <Text style={styles.yearMonthCount}>{mItems.length}</Text>
                  </View>
                  <View style={styles.miniBarTrack}>
                    <View style={[styles.miniBarFill, { width: `${Math.min(100, mItems.length * 22)}%` }]} />
                  </View>
                  <Text style={styles.yearMonthMeta}>{pendingCount > 0 ? `${pendingCount} yaklaşan` : "Temiz"}</Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </Card>

      {/* Tek Satır Kategori Çipleri */}
      <View style={styles.filterRow}>
        {(
          [
            { key: "all", label: "Tümü", icon: "layers-outline" },
            { key: "bill", label: "Fatura", icon: "receipt-outline" },
            { key: "exam", label: "Sınav", icon: "school-outline" },
            { key: "homework", label: "Ödev", icon: "document-text-outline" },
            { key: "calendar", label: "Takvim", icon: "calendar-outline" },
          ] as const
        ).map(chip => {
          const active = categoryFilter === chip.key;
          return (
            <Pressable
              key={chip.key}
              accessibilityRole="button"
              onPress={() => setCategoryFilter(chip.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Ionicons
                name={chip.icon}
                size={13}
                color={active ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{chip.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Başlık + İkon Görünüm Seçici (Önce Akış, Sonra Alanlar) */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>
          {periodMode === "year"
            ? `${selectedYear} Yılı Tüm Yaklaşanlar (${visibleEvents.length})`
            : selectedDay !== null
              ? `${selectedDay} ${LAB_MONTH_NAMES[selectedMonth]} Kayıtları (${visibleEvents.length})`
              : `${LAB_MONTH_NAMES[selectedMonth]} Yaklaşanlar (${visibleEvents.length})`}
        </Text>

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

      {/* Liste */}
      {visibleEvents.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>Seçili kriterde kayıt bulunmuyor.</Text>
        </Card>
      ) : viewMode === "timeline" ? (
        <View style={styles.listWrap}>
          {visibleEvents.map(item => (
            <Pressable
              key={item.id}
              onPress={() => onToggleComplete(item.id)}
              style={[styles.eventCard, item.isCompleted && styles.eventCardDone]}
            >
              <View style={styles.dateBadge}>
                <Text style={styles.dateBadgeDay}>{item.day}</Text>
                <Text style={styles.dateBadgeMonth}>{LAB_SHORT_MONTH_NAMES[item.month]?.toUpperCase()}</Text>
              </View>

              <View style={styles.eventMain}>
                <Text style={[styles.eventTitle, item.isCompleted && styles.eventTitleDone]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.eventSub} numberOfLines={1}>
                  {item.categoryLabel} · {item.subtitle}
                </Text>
              </View>

              <View style={styles.eventRight}>
                {item.amount !== undefined && (
                  <Text style={styles.amountText}>{item.amount.toLocaleString("tr-TR")} ₺</Text>
                )}
                <Text
                  style={[
                    styles.remainingPill,
                    item.urgency === "critical" && !item.isCompleted && styles.remainingCritical,
                  ]}
                >
                  {item.isCompleted ? "Tamamlandı" : item.remainingLabel}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.listWrap}>
          {groupedByArea.map(([areaTitle, items]) => (
            <View key={areaTitle} style={styles.areaSection}>
              <View style={styles.areaHeader}>
                <Text style={styles.areaTitle}>{areaTitle}</Text>
                <Text style={styles.areaCount}>{items.length} kayıt</Text>
              </View>
              {items.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => onToggleComplete(item.id)}
                  style={[styles.eventCard, item.isCompleted && styles.eventCardDone]}
                >
                  <Ionicons
                    name={item.isCompleted ? "checkmark-circle" : item.icon}
                    size={18}
                    color={item.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
                  />
                  <View style={styles.eventMain}>
                    <Text style={[styles.eventTitle, item.isCompleted && styles.eventTitleDone]}>{item.title}</Text>
                    <Text style={styles.eventSub}>
                      {item.dateLabel} · {item.remainingLabel}
                    </Text>
                  </View>
                </Pressable>
              ))}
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
  topCard: {
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.sm,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthNavGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  monthTitleWrap: {
    paddingHorizontal: 6,
  },
  monthTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  jumpCurrentText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  rightControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  yearTogglePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  yearTogglePillActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  yearToggleText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  yearToggleTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  collapseBtn: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarWrap: {
    gap: 6,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  weekdayRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  weekdayLabel: {
    width: "13.5%",
    textAlign: "center",
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 4,
  },
  dayCell: {
    width: "14.28%",
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    gap: 2,
  },
  dayCellWithEvents: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  dayCellToday: {
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  dayCellSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  dayNumber: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  dayNumberHasEvents: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  dayNumberToday: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  dayNumberSelected: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  dotsRow: {
    flexDirection: "row",
    gap: 3,
    height: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  selectedDayBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
  },
  selectedDayBannerText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primaryDeep,
  },
  clearDayText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  yearHeatmapGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "space-between",
    paddingTop: 4,
  },
  yearMonthBox: {
    width: "31.5%",
    padding: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  yearMonthBoxActive: {
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.primary,
  },
  yearMonthBoxCurrent: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  yearMonthTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  yearMonthName: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  yearMonthNameCurrent: {
    color: mobileTheme.colors.primary,
  },
  yearMonthCount: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  miniBarTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  miniBarFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
  },
  yearMonthMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  filterChipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  filterChipText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  filterChipTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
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
  listWrap: {
    gap: 8,
  },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  eventCardDone: {
    opacity: 0.55,
  },
  dateBadge: {
    width: 42,
    height: 42,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  dateBadgeDay: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  dateBadgeMonth: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
  },
  eventMain: {
    flex: 1,
    gap: 2,
  },
  eventTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  eventTitleDone: {
    textDecorationLine: "line-through",
  },
  eventSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  eventRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  amountText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
    fontVariant: ["tabular-nums"],
  },
  remainingPill: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  remainingCritical: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.danger,
  },
  areaSection: {
    gap: 6,
    marginBottom: 6,
  },
  areaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  areaTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  areaCount: {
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
