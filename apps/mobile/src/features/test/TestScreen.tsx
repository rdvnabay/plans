import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { mobileTheme, themedStyles } from "@/theme";
import type { AgendaAreaConfig, AgendaAreaKey, UpcomingEventItem } from "./types";
import { getEventArea, useUpcomingEvents } from "./useUpcomingEvents";
import { UpcomingEventCreateSheet, UpcomingEventRow, UpcomingFilterChips, UpcomingPeriodBar } from "./widgets";

type ViewMode = "timeline" | "grouped";

const VIEW_OPTIONS: readonly {
  value: ViewMode;
  ariaLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "timeline", ariaLabel: "Zaman akışı görünümü", icon: "time-outline" },
  { value: "grouped", ariaLabel: "Alanlara göre görünüm", icon: "grid-outline" },
];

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

  const [viewMode, setViewMode] = useState<ViewMode>("timeline");
  const [createSheetVisible, setCreateSheetVisible] = useState(false);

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
        onChangePeriodMode={setPeriodMode}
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
        onSelectMonthInYear={selectMonthInYear}
      />

      {/* Kategori Filtreleme (Kaydırmasız Çok Satırlı Çipler) */}
      <UpcomingFilterChips selected={selectedCategory} onSelect={setSelectedCategory} counts={counts} />

      {/* Liste Görünüm Başlığı & İkon Görünüm Seçici (Önce Akış, Sonra Alanlar) */}
      <View style={styles.listHeaderRow}>
        <Text style={styles.listSectionTitle} numberOfLines={1}>
          {listHeaderTitle}
        </Text>

        <View accessibilityRole="tablist" style={styles.viewSwitch}>
          {VIEW_OPTIONS.map(option => {
            const selected = option.value === viewMode;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="tab"
                accessibilityLabel={option.ariaLabel}
                accessibilityState={{ selected }}
                hitSlop={{ top: 6, bottom: 6 }}
                onPress={() => setViewMode(option.value)}
                style={({ pressed }) => [
                  styles.viewOption,
                  selected && styles.viewOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={option.icon}
                  size={15}
                  color={selected ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
                />
              </Pressable>
            );
          })}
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
        ) : viewMode === "grouped" ? (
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
  pressed: {
    opacity: 0.75,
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
