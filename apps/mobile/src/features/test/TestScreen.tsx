import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { mobileTheme, themedStyles } from "@/theme";
import type { AgendaAreaConfig, AgendaAreaKey, UpcomingEventItem } from "./types";
import { getEventArea, useUpcomingEvents } from "./useUpcomingEvents";
import {
  UpcomingEventCreateSheet,
  UpcomingEventRow,
  UpcomingEventsHeroCard,
  UpcomingFilterChips,
  UpcomingStatsOverviewCard,
} from "./widgets";

type ViewMode = "grouped" | "timeline";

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
 * Yaklaşan etkinlikler, ödevler, sınavlar ve bütçe zaman akışı merkezi.
 */
export function TestScreen() {
  const {
    events,
    allEvents,
    nextUpEvent,
    counts,
    selectedCategory,
    setSelectedCategory,
    toggleComplete,
    addCustomEvent,
    loadSampleEvents,
    clearAllEvents,
  } = useUpcomingEvents();

  const [viewMode, setViewMode] = useState<ViewMode>("grouped");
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

  return (
    <Screen>
      <ScreenHeader
        title="Ajanda"
        subtitle="Yaklaşan etkinliklerin ve zaman akışın"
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

      {/* En Yakın Olay Vurgusu */}
      <UpcomingEventsHeroCard
        event={nextUpEvent}
        onToggleComplete={toggleComplete}
        onAddPress={() => setCreateSheetVisible(true)}
      />

      {/* İstatistikler */}
      <UpcomingStatsOverviewCard counts={counts} />

      {/* Kategori Filtreleme (Kaydırmasız Çok Satırlı Çipler) */}
      <UpcomingFilterChips selected={selectedCategory} onSelect={setSelectedCategory} counts={counts} />

      {/* Liste Görünüm Başlığı & Gruplama Seçici */}
      <View style={styles.listHeaderRow}>
        <Text style={styles.listSectionTitle}>
          {selectedCategory === "all" ? "Tüm Etkinlikler" : "Filtrelenmiş Etkinlikler"}
        </Text>

        <View style={styles.viewModeToggle}>
          <Pressable
            onPress={() => setViewMode("grouped")}
            style={[styles.modeButton, viewMode === "grouped" && styles.modeButtonActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: viewMode === "grouped" }}
            accessibilityLabel="Alanlara göre gruplu görünüm"
          >
            <Ionicons
              name="grid-outline"
              size={13}
              color={viewMode === "grouped" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
            />
            <Text style={[styles.modeButtonText, viewMode === "grouped" && styles.modeButtonTextActive]}>
              Alanlara Göre
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setViewMode("timeline")}
            style={[styles.modeButton, viewMode === "timeline" && styles.modeButtonActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: viewMode === "timeline" }}
            accessibilityLabel="Zaman akışı görünümü"
          >
            <Ionicons
              name="time-outline"
              size={13}
              color={viewMode === "timeline" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
            />
            <Text style={[styles.modeButtonText, viewMode === "timeline" && styles.modeButtonTextActive]}>
              Zaman Akışı
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Liste Gövdesi */}
      <View style={styles.listContainer}>
        {events.length === 0 ? (
          <EmptyState
            icon="flask-outline"
            title={allEvents.length === 0 ? "Ajandada Henüz Etkinlik Yok" : "Filtreye Uygun Etkinlik Yok"}
            message={
              allEvents.length === 0
                ? "Test amaçlı veri girişi yapabilir veya örnek test verilerini tek tıkla yükleyebilirsiniz."
                : "Seçili kategoride etkinlik bulunmuyor. Tüm etkinlikleri görmek için filtreyi sıfırlayabilirsiniz."
            }
            actionLabel={allEvents.length === 0 ? "Örnek Test Verilerini Yükle" : "Tüm Etkinlikleri Göster"}
            onAction={allEvents.length === 0 ? loadSampleEvents : () => setSelectedCategory("all")}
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
  },
  listSectionTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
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
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: 10,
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
