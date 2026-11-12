import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { mobileTheme, themedStyles } from "@/theme";
import { useUpcomingEvents } from "./useUpcomingEvents";
import {
  UpcomingEventCreateSheet,
  UpcomingEventRow,
  UpcomingEventsHeroCard,
  UpcomingFilterChips,
  UpcomingStatsOverviewCard,
} from "./widgets";

/**
 * Laboratuvar:
 * Tüm modüller için ortak yaklaşan etkinlikler ve zaman akışı merkezi.
 */
export function TestScreen() {
  const {
    events,
    nextUpEvent,
    counts,
    selectedCategory,
    setSelectedCategory,
    toggleComplete,
    addCustomEvent,
    removeCustomEvent,
  } = useUpcomingEvents();

  const [createSheetVisible, setCreateSheetVisible] = useState(false);

  return (
    <Screen>
      {/* Üst Başlık & Ekle Butonu */}
      <ScreenHeader
        title="Laboratuvar"
        subtitle="Ortak yaklaşan etkinlikler & olay akışı"
        rightAction={
          <Pressable
            hitSlop={8}
            onPress={() => setCreateSheetVisible(true)}
            style={styles.headerAddBtn}
          >
            <Ionicons name="add" size={18} color={mobileTheme.colors.primary} />
            <Text style={styles.headerAddText}>Olay Ekle</Text>
          </Pressable>
        }
      />

      {/* Hero Kart: Sıradaki En Yakın Olay */}
      <UpcomingEventsHeroCard
        event={nextUpEvent}
        onToggleComplete={toggleComplete}
        onAddPress={() => setCreateSheetVisible(true)}
      />

      {/* Mini İstatistik Özeti */}
      <UpcomingStatsOverviewCard counts={counts} />

      {/* Kategori Filtre Çipleri */}
      <UpcomingFilterChips
        selected={selectedCategory}
        onSelect={setSelectedCategory}
        counts={counts}
      />

      {/* Olay Akış Listesi */}
      <View style={styles.listContainer}>
        {events.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="Etkinlik Bulunamadı"
            message="Bu kategoride şu an yaklaşan bir olay bulunmuyor."
          />
        ) : (
          events.map(item => (
            <UpcomingEventRow
              key={item.id}
              item={item}
              onToggleComplete={toggleComplete}
              onRemoveCustom={removeCustomEvent}
            />
          ))
        )}
      </View>

      {/* Yeni Simülasyon Olayı Ekleme Sayfası */}
      <UpcomingEventCreateSheet
        visible={createSheetVisible}
        onClose={() => setCreateSheetVisible(false)}
        onAdd={addCustomEvent}
      />
    </Screen>
  );
}

const styles = themedStyles(() => ({
  headerAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${mobileTheme.colors.primary}15`,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: `${mobileTheme.colors.primary}30`,
  },
  headerAddText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  listContainer: {
    paddingBottom: 24,
  },
}));
