import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { mobileTheme, themedStyles } from "@/theme";
import { useUpcomingEvents } from "./useUpcomingEvents";
import { UpcomingEventRow, UpcomingFilterChips, UpcomingPeriodBar, type AgendaViewMode } from "./widgets";

/**
 * Ajanda:
 * Takvim/dönem gezgini, kategori filtre şeridi ve etkinlik listesini
 * Akış sayfası gibi tam genişlikli tek birleşik yüzeyde bütünleştiren ekran.
 */
export function TestScreen() {
  const {
    events,
    groupedEvents,
    counts,
    weekCells,
    calendarCells,
    yearlyMonthSummaries,
    emptyState,
    periodMode,
    setPeriodMode,
    selectedDay,
    selectedDayLabel,
    toggleSelectDay,
    selectWeekDay,
    clearSelectedDay,
    isCalendarCollapsed,
    toggleCalendarCollapsed,
    selectedMonthLabel,
    selectedYearLabel,
    isCurrentWeekSelected,
    isCurrentMonthSelected,
    isCurrentYearSelected,
    goToPreviousWeek,
    goToNextWeek,
    goToPreviousMonth,
    goToNextMonth,
    goToCurrentMonth,
    selectMonthInYear,
    goToPreviousYear,
    goToNextYear,
    goToCurrentYear,
    selectedCategory,
    setSelectedCategory,
    toggleComplete,
  } = useUpcomingEvents();

  const [viewMode, setViewMode] = useState<AgendaViewMode>("timeline");

  return (
    <Screen horizontalPadding={0}>
      <View style={styles.topInset}>
        <ScreenHeader title="Ajanda" subtitle="Takvim, kategori filtreleri ve yaklaşan etkinlik akışı" />
      </View>

      {/* Tek Birleşik Ajanda Yüzeyi: 1) Takvim & Dönem -> 2) Filtre & Görünüm Köprüsü -> 3) Bağlı İçerik */}
      <View style={styles.unifiedSurface}>
        <UpcomingPeriodBar
          periodMode={periodMode}
          onChangePeriodMode={setPeriodMode}
          selectedMonthLabel={selectedMonthLabel}
          selectedYearLabel={selectedYearLabel}
          selectedDay={selectedDay}
          isCalendarCollapsed={isCalendarCollapsed}
          isCurrentWeekSelected={isCurrentWeekSelected}
          isCurrentMonthSelected={isCurrentMonthSelected}
          isCurrentYearSelected={isCurrentYearSelected}
          weekCells={weekCells}
          calendarCells={calendarCells}
          yearlyMonthSummaries={yearlyMonthSummaries}
          onPrevWeek={goToPreviousWeek}
          onNextWeek={goToNextWeek}
          onPrevMonth={goToPreviousMonth}
          onNextMonth={goToNextMonth}
          onResetToCurrentMonth={goToCurrentMonth}
          onPrevYear={goToPreviousYear}
          onNextYear={goToNextYear}
          onResetToCurrentYear={goToCurrentYear}
          onSelectWeekDay={selectWeekDay}
          onSelectDay={toggleSelectDay}
          onToggleCalendarCollapsed={toggleCalendarCollapsed}
          onSelectMonthInYear={selectMonthInYear}
        />

        <UpcomingFilterChips
          selected={selectedCategory}
          onSelect={setSelectedCategory}
          counts={counts}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          selectedDayLabel={selectedDayLabel}
          onClearSelectedDay={clearSelectedDay}
        />

        <View style={styles.contentBody}>
          {events.length === 0 ? (
            <View style={styles.emptyWrap}>
              <EmptyState
                icon="calendar-outline"
                title={emptyState.title}
                message={emptyState.message}
                actionLabel={emptyState.actionLabel}
                onAction={emptyState.onAction}
              />
            </View>
          ) : viewMode === "grouped" ? (
            groupedEvents.map((group, groupIdx) => (
              <View key={group.config.key} style={[styles.groupSection, groupIdx > 0 && styles.groupSectionDivider]}>
                <View style={styles.groupHeaderRow}>
                  <View style={styles.groupTitleGroup}>
                    <View style={styles.groupIconCircle}>
                      <Ionicons name={group.config.icon} size={14} color={mobileTheme.colors.primary} />
                    </View>
                    <View style={styles.groupTextWrap}>
                      <Text style={styles.groupTitle}>{group.config.title}</Text>
                      <Text style={styles.groupSubtitle}>{group.config.subtitle}</Text>
                    </View>
                  </View>

                  <View style={styles.groupCountBadge}>
                    <Text style={styles.groupCountText}>{group.items.length}</Text>
                  </View>
                </View>

                <View>
                  {group.items.map((item, idx) => (
                    <UpcomingEventRow
                      key={item.id}
                      item={item}
                      showDateBadge={false}
                      isLast={idx === group.items.length - 1}
                      onToggleComplete={toggleComplete}
                    />
                  ))}
                </View>
              </View>
            ))
          ) : (
            events.map((item, idx) => (
              <UpcomingEventRow
                key={item.id}
                item={item}
                showDateBadge
                isLast={idx === events.length - 1}
                onToggleComplete={toggleComplete}
              />
            ))
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  topInset: {
    paddingHorizontal: mobileTheme.spacing.md,
  },
  unifiedSurface: {
    backgroundColor: mobileTheme.colors.background,
  },
  contentBody: { backgroundColor: mobileTheme.colors.surface },
  emptyWrap: {
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.sm,
  },
  groupSection: { backgroundColor: mobileTheme.colors.surface },
  groupSectionDivider: { borderTopWidth: 1, borderTopColor: mobileTheme.colors.border },
  groupHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  groupTitleGroup: { flexDirection: "row", alignItems: "center", gap: mobileTheme.spacing.sm, flex: 1 },
  groupIconCircle: {
    width: 26,
    height: 26,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  groupTextWrap: { flex: 1 },
  groupTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  groupSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  groupCountBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  groupCountText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
}));
