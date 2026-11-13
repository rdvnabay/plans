import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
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
      <ScreenHeader
        title="Laboratuvar"
        subtitle="Ortak yaklaşan etkinlikler & olay akışı"
        trailing={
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

      <Pressable
        accessibilityRole="button"
        accessibilityHint="Beş farklı plan ekleme popup tasarımını açar"
        onPress={() => router.push("/test2")}
        style={({ pressed }) => [styles.labEntry, pressed && styles.pressed]}
      >
        <View style={styles.labIcon}>
          <Ionicons name="flask-outline" size={21} color={mobileTheme.colors.primary} />
        </View>
        <View style={styles.labCopy}>
          <Text style={styles.labTitle}>Plan ekleme prototipleri</Text>
          <Text style={styles.labDescription}>5 farklı hızlı ekleme deneyimini test et</Text>
        </View>
        <Ionicons name="chevron-forward" size={19} color={mobileTheme.colors.textMuted} />
      </Pressable>

      <UpcomingEventsHeroCard
        event={nextUpEvent}
        onToggleComplete={toggleComplete}
        onAddPress={() => setCreateSheetVisible(true)}
      />

      <UpcomingStatsOverviewCard counts={counts} />

      <UpcomingFilterChips
        selected={selectedCategory}
        onSelect={setSelectedCategory}
        counts={counts}
      />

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
  labEntry: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  labIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  labCopy: { flex: 1, gap: 3 },
  labTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  labDescription: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.72 },
  listContainer: { paddingBottom: 24 },
}));
