import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { mobileTheme, themedStyles } from "@/theme";
import { useUpcomingEvents } from "./useUpcomingEvents";
import { UpcomingEventRow, UpcomingFilterChips, UpcomingPeriodBar, type AgendaViewMode } from "./widgets";

/**
 * Ajanda:
 * Takvim/dönem gezgini, kategori filtre şeridi ve etkinlik listesini
 * tek birleşik yüzeyde (Unified Agenda Surface) bütünleştiren ekran.
 */
export function TestScreen() {
  const {
    events,
    groupedEvents,
    counts,
    calendarCells,
    yearlyMonthSummaries,
    emptyState,
    periodMode,
    setPeriodMode,
    selectedDay,
    selectedDayLabel,
    toggleSelectDay,
    clearSelectedDay,
    isCalendarCollapsed,
    toggleCalendarCollapsed,
    selectedMonthLabel,
    selectedYearLabel,
    isCurrentMonthSelected,
    isCurrentYearSelected,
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
    <Screen>
      <ScreenHeader title="Ajanda" subtitle="Takvim, kategori filtreleri ve yaklaşan etkinlik akışı" />

      {/* Tek Birleşik Ajanda Yüzeyi: 1) Takvim & Dönem -> 2) Filtre & Görünüm Köprüsü -> 3) Bağlı İçerik */}
      <Card style={styles.unifiedSurface}>
        <UpcomingPeriodBar
          periodMode={periodMode}
          onChangePeriodMode={setPeriodMode}
          selectedMonthLabel={selectedMonthLabel}
          selectedYearLabel={selectedYearLabel}
          selectedDay={selectedDay}
          isCalendarCollapsed={isCalendarCollapsed}
          isCurrentMonthSelected={isCurrentMonthSelected}
          isCurrentYearSelected={isCurrentYearSelected}
          calendarCells={calendarCells}
          yearlyMonthSummaries={yearlyMonthSummaries}
          onPrevMonth={goToPreviousMonth}
          onNextMonth={goToNextMonth}
          onResetToCurrentMonth={goToCurrentMonth}
          onPrevYear={goToPreviousYear}
          onNextYear={goToNextYear}
          onResetToCurrentYear={goToCurrentYear}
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
      </Card>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  unifiedSurface: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: 0,
    marginBottom: 28,
    overflow: "hidden",
  },
  contentBody: { backgroundColor: mobileTheme.colors.surface },
  emptyWrap: { padding: mobileTheme.spacing.sm },
  groupSection: { backgroundColor: mobileTheme.colors.surface },
  groupSectionDivider: { borderTopWidth: 1, borderTopColor: mobileTheme.colors.border },
  groupHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: mobileTheme.spacing.sm,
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
