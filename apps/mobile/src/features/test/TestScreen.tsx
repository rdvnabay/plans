import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { mobileTheme, themedStyles } from "@/theme";
import type { AgendaAreaConfig, AgendaAreaKey, AgendaPeriodMode, UpcomingEventItem } from "./types";
import { getEventArea, MONTH_NAMES, useUpcomingEvents } from "./useUpcomingEvents";
import {
  UpcomingEventCreateSheet,
  UpcomingEventRow,
  UpcomingEventsHeroCard,
  UpcomingFilterChips,
  UpcomingPeriodBar,
  UpcomingStatsOverviewCard,
} from "./widgets";

type ViewMode = "grouped" | "timeline" | "byMonth";

const AREA_CONFIGS: Record<AgendaAreaKey, AgendaAreaConfig> = {
  academy: {
    key: "academy",
    title: "Akademi & Dersler",
    subtitle: "Sınav tarihleri ve ödev teslimleri",
    icon: "school-outline",
  },
  budget: {
    key: "budget",
    title: "Bütçe & Finans",
    subtitle: "Faturalar ve düzenli abonelikler",
    icon: "receipt-outline",
  },
  calendar: {
    key: "calendar",
    title: "Zaman & Rutinler",
    subtitle: "Haftalık planlar ve takvim etkinlikleri",
    icon: "calendar-outline",
  },
  general: {
    key: "general",
    title: "Genel",
    subtitle: "Diğer hatırlatıcılar ve etkinlikler",
    icon: "sparkles-outline",
  },
};

const AREA_ORDER: AgendaAreaKey[] = ["academy", "budget", "calendar", "general"];

/**
 * Ajanda:
 * Aylık bazlı değerlendirme, aylar arası gezinme ve yıllık genel bakış merkezi.
 */
export function TestScreen() {
  const {
    events,
    periodEvents,
    allEvents,
    nextUpEvent,
    counts,
    yearlyMonthSummaries,
    periodMode,
    setPeriodMode,
    selectedYear,
    selectedMonth,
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
    addCustomEvent,
    loadSampleEvents,
    clearAllEvents,
  } = useUpcomingEvents();

  const [viewMode, setViewMode] = useState<ViewMode>("grouped");
  const [createSheetVisible, setCreateSheetVisible] = useState(false);

  const handleChangePeriodMode = (mode: AgendaPeriodMode) => {
    setPeriodMode(mode);
    if (mode === "year") {
      setViewMode("byMonth");
    } else if (viewMode === "byMonth") {
      setViewMode("grouped");
    }
  };

  // Etkinlikleri alanlara göre grupla
  const groupedEvents = useMemo(() => {
    const map: Record<AgendaAreaKey, UpcomingEventItem[]> = {
      academy: [],
      budget: [],
      calendar: [],
      general: [],
    };

    events.forEach(item => {
      const area = getEventArea(item);
      map[area].push(item);
    });

    return AREA_ORDER.map(areaKey => ({
      config: AREA_CONFIGS[areaKey],
      items: map[areaKey],
    })).filter(group => group.items.length > 0);
  }, [events]);

  // Etkinlikleri aylara göre grupla (Yıllık Genel Bakış için)
  const monthGroupedEvents = useMemo(() => {
    const map = new Map<number, UpcomingEventItem[]>();

    events.forEach(item => {
      const m = new Date(item.dueTimestamp).getMonth();
      const existing = map.get(m) ?? [];
      existing.push(item);
      map.set(m, existing);
    });

    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([monthIdx, items]) => ({
        monthIndex: monthIdx,
        title: `${MONTH_NAMES[monthIdx] ?? ""} ${selectedYear}`,
        subtitle: `${items.filter(e => !e.isCompleted).length} yaklaşan · ${items.filter(e => e.isCompleted).length} tamamlanan`,
        items,
      }));
  }, [events, selectedYear]);

  const effectiveViewMode: ViewMode = periodMode === "month" && viewMode === "byMonth" ? "grouped" : viewMode;

  const listHeaderTitle =
    periodMode === "month"
      ? selectedCategory === "all"
        ? `${selectedMonthLabel} Kayıtları`
        : `${selectedMonthLabel} (Filtreli)`
      : selectedCategory === "all"
        ? `${selectedYearLabel} Yaklaşan Etkinlikler`
        : `${selectedYearLabel} (Filtreli)`;

  return (
    <Screen>
      <ScreenHeader
        title="Ajanda"
        subtitle="Aylık değerlendirme ve yıllık yaklaşan etkinlik akışı"
        trailing={
          <Pressable
            hitSlop={8}
            onPress={() => setCreateSheetVisible(true)}
            style={styles.headerAddBtn}
            accessibilityRole="button"
            accessibilityLabel="Test amaçlı etkinlik ekle veya yönet"
          >
            <Ionicons name="add" size={18} color={mobileTheme.colors.primary} />
            <Text style={styles.headerAddText}>Etkinlik Ekle</Text>
          </Pressable>
        }
      />

      {/* Dönem Seçici (Aylık Değerlendirme / Yıllık Genel Bakış) & Aylar Arası Geçiş */}
      <UpcomingPeriodBar
        periodMode={periodMode}
        onChangePeriodMode={handleChangePeriodMode}
        selectedMonthLabel={selectedMonthLabel}
        selectedYearLabel={selectedYearLabel}
        isCurrentMonthSelected={isCurrentMonthSelected}
        isCurrentYearSelected={isCurrentYearSelected}
        totalInPeriod={counts.all}
        pendingInPeriod={counts.pending}
        yearlyMonthSummaries={yearlyMonthSummaries}
        onPrevMonth={goToPreviousMonth}
        onNextMonth={goToNextMonth}
        onResetToCurrentMonth={goToCurrentMonth}
        onPrevYear={goToPreviousYear}
        onNextYear={goToNextYear}
        onResetToCurrentYear={goToCurrentYear}
        onSelectMonthInYear={monthIdx => {
          selectMonthInYear(monthIdx);
          if (viewMode === "byMonth") {
            setViewMode("grouped");
          }
        }}
      />

      {/* En Yakın Olay Vurgusu */}
      <UpcomingEventsHeroCard
        event={nextUpEvent}
        periodLabel={periodMode === "month" ? selectedMonthLabel : selectedYearLabel}
        onToggleComplete={toggleComplete}
        onAddPress={() => setCreateSheetVisible(true)}
      />

      {/* Seçili Dönem İstatistikleri */}
      <UpcomingStatsOverviewCard counts={counts} />

      {/* Kategori Filtreleme (Kaydırmasız Çok Satırlı Çipler) */}
      <UpcomingFilterChips selected={selectedCategory} onSelect={setSelectedCategory} counts={counts} />

      {/* Liste Görünüm Başlığı & Gruplama Seçici */}
      <View style={styles.listHeaderRow}>
        <Text style={styles.listSectionTitle} numberOfLines={1}>
          {listHeaderTitle}
        </Text>

        <View style={styles.viewModeToggle}>
          {periodMode === "year" && (
            <Pressable
              onPress={() => setViewMode("byMonth")}
              style={[styles.modeButton, effectiveViewMode === "byMonth" && styles.modeButtonActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: effectiveViewMode === "byMonth" }}
              accessibilityLabel="Aylara göre gruplu görünüm"
            >
              <Ionicons
                name="calendar-clear-outline"
                size={13}
                color={effectiveViewMode === "byMonth" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
              />
              <Text style={[styles.modeButtonText, effectiveViewMode === "byMonth" && styles.modeButtonTextActive]}>
                Aylar
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={() => setViewMode("grouped")}
            style={[styles.modeButton, effectiveViewMode === "grouped" && styles.modeButtonActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: effectiveViewMode === "grouped" }}
            accessibilityLabel="Alanlara göre gruplu görünüm"
          >
            <Ionicons
              name="grid-outline"
              size={13}
              color={effectiveViewMode === "grouped" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
            />
            <Text style={[styles.modeButtonText, effectiveViewMode === "grouped" && styles.modeButtonTextActive]}>
              Alanlar
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setViewMode("timeline")}
            style={[styles.modeButton, effectiveViewMode === "timeline" && styles.modeButtonActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: effectiveViewMode === "timeline" }}
            accessibilityLabel="Zaman akışı görünümü"
          >
            <Ionicons
              name="time-outline"
              size={13}
              color={effectiveViewMode === "timeline" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
            />
            <Text style={[styles.modeButtonText, effectiveViewMode === "timeline" && styles.modeButtonTextActive]}>
              Akış
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Liste Gövdesi */}
      <View style={styles.listContainer}>
        {events.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title={
              allEvents.length === 0
                ? "Ajandada Henüz Etkinlik Yok"
                : periodEvents.length === 0
                  ? `${periodMode === "month" ? selectedMonthLabel : selectedYearLabel} Döneminde Kayıt Yok`
                  : "Filtreye Uygun Etkinlik Yok"
            }
            message={
              allEvents.length === 0
                ? "Test amaçlı veri girişi yapabilir veya örnek test verilerini tek tıkla yükleyebilirsiniz."
                : periodEvents.length === 0
                  ? periodMode === "month"
                    ? `${selectedMonthLabel} ayı için henüz yaklaşan aktivite veya kayıt eklenmemiş. Bu aya yeni kayıt ekleyebilir veya yıllık genel bakışa geçebilirsiniz.`
                    : `${selectedYearLabel} yılı için yaklaşan etkinlik bulunmuyor.`
                  : "Seçili kategoride etkinlik bulunmuyor. Tüm etkinlikleri görmek için filtreyi sıfırlayabilirsiniz."
            }
            actionLabel={
              allEvents.length === 0
                ? "Örnek Test Verilerini Yükle"
                : periodEvents.length === 0
                  ? periodMode === "month"
                    ? `${selectedMonthLabel} İçin Etkinlik Ekle`
                    : "İçinde Bulunduğumuz Aya Dön"
                  : "Tüm Kategorileri Göster"
            }
            onAction={
              allEvents.length === 0
                ? loadSampleEvents
                : periodEvents.length === 0
                  ? periodMode === "month"
                    ? () => setCreateSheetVisible(true)
                    : goToCurrentMonth
                  : () => setSelectedCategory("all")
            }
          />
        ) : effectiveViewMode === "byMonth" ? (
          // Yıllık Genel Bakış: Aylara Göre Gruplu Görünüm
          monthGroupedEvents.map(group => (
            <View key={group.monthIndex} style={styles.groupSection}>
              <Pressable
                onPress={() => {
                  selectMonthInYear(group.monthIndex);
                  setViewMode("grouped");
                }}
                style={styles.groupHeaderRow}
                accessibilityRole="button"
                accessibilityLabel={`${group.title} aylık değerlendirmesini aç`}
              >
                <View style={styles.groupTitleGroup}>
                  <View style={styles.groupIconCircle}>
                    <Ionicons name="calendar-outline" size={14} color={mobileTheme.colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.groupTitle}>{group.title}</Text>
                    <Text style={styles.groupSubtitle}>{group.subtitle}</Text>
                  </View>
                </View>

                <View style={styles.monthHeaderRight}>
                  <View style={styles.groupCountBadge}>
                    <Text style={styles.groupCountText}>{group.items.length}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={14} color={mobileTheme.colors.textMuted} />
                </View>
              </Pressable>

              <View style={styles.groupItemsContainer}>
                {group.items.map(item => (
                  <UpcomingEventRow key={item.id} item={item} onToggleComplete={toggleComplete} />
                ))}
              </View>
            </View>
          ))
        ) : effectiveViewMode === "grouped" ? (
          // Alanlara göre gruplu görünüm
          groupedEvents.map(group => (
            <View key={group.config.key} style={styles.groupSection}>
              {/* Alan Başlığı */}
              <View style={styles.groupHeaderRow}>
                <View style={styles.groupTitleGroup}>
                  <View style={styles.groupIconCircle}>
                    <Ionicons name={group.config.icon} size={14} color={mobileTheme.colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.groupTitle}>{group.config.title}</Text>
                    <Text style={styles.groupSubtitle}>{group.config.subtitle}</Text>
                  </View>
                </View>

                <View style={styles.groupCountBadge}>
                  <Text style={styles.groupCountText}>{group.items.length}</Text>
                </View>
              </View>

              {/* Alan İçeriğindeki Etkinlikler */}
              <View style={styles.groupItemsContainer}>
                {group.items.map(item => (
                  <UpcomingEventRow key={item.id} item={item} onToggleComplete={toggleComplete} />
                ))}
              </View>
            </View>
          ))
        ) : (
          // Zaman akışı görünümü
          events.map(item => <UpcomingEventRow key={item.id} item={item} onToggleComplete={toggleComplete} />)
        )}
      </View>

      {/* Test Amaçlı Veri Girişi ve Yönetimi Modalı */}
      <UpcomingEventCreateSheet
        visible={createSheetVisible}
        onClose={() => setCreateSheetVisible(false)}
        onAdd={addCustomEvent}
        onLoadSamples={loadSampleEvents}
        onClearAll={clearAllEvents}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
      />
    </Screen>
  );
}

const styles = themedStyles(() => ({
  listHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: mobileTheme.spacing.sm,
    paddingHorizontal: 2,
    gap: mobileTheme.spacing.xs,
  },
  listSectionTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  viewModeToggle: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.full,
    padding: 3,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  modeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xxs,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
  },
  modeButtonActive: {
    backgroundColor: mobileTheme.colors.surface,
    ...mobileTheme.shadow.card,
  },
  modeButtonText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  modeButtonTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  listContainer: {
    paddingBottom: 28,
  },
  groupSection: {
    marginBottom: mobileTheme.spacing.md,
  },
  groupHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: mobileTheme.spacing.sm,
    paddingHorizontal: mobileTheme.spacing.xxs,
  },
  groupTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    flex: 1,
  },
  groupIconCircle: {
    width: 26,
    height: 26,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  groupTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  groupSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  monthHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
  },
  groupCountBadge: {
    paddingHorizontal: 7,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  groupCountText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  groupItemsContainer: {
    gap: mobileTheme.spacing.xxs,
  },
  headerAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xxs,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    minHeight: 36,
  },
  headerAddText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
}));
