import { useState } from "react";
import { router } from "expo-router";
import { View } from "react-native";
import { Screen } from "@/components/Screen";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useQuickAdd } from "@/features/quick-add/QuickAddProvider";
import {
  CalendarAgendaStreamCard,
  CalendarCategoryFilterCard,
  CalendarMilestonesCountdownCard,
  CalendarMonthViewCard,
  type CalendarDomain,
} from "@/features/calendar/widgets";
import { themedStyles } from "@/theme";

export function CalendarScreen() {
  const { openQuickAdd } = useQuickAdd();
  const [selectedDateKey, setSelectedDateKey] = useState("2026-11-08");
  const [selectedDomain, setSelectedDomain] = useState<CalendarDomain>("all");

  const formattedDateLabel = new Date(selectedDateKey).toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <View style={styles.root}>
      <Screen>
        {/* Header Bar */}
        <ScreenHeader
          eyebrow="Kasım 2026"
          title="Takvim"
          subtitle="Aylık ajanda, etkinlikler ve kritik tarihler"
          trailing={
            <View style={styles.headerActions}>
              <IconButton
                icon="today-outline"
                label="Bugüne git"
                variant="plain"
                onPress={() => setSelectedDateKey("2026-11-08")}
              />
              <IconButton icon="add" label="Etkinlik veya plan ekle" variant="filled" onPress={() => openQuickAdd()} />
            </View>
          }
        />

        <View style={styles.content}>
          {/* 1. İnteraktif Aylık Takvim Görünümü */}
          <CalendarMonthViewCard selectedDateKey={selectedDateKey} onSelectDate={setSelectedDateKey} />

          {/* 2. Alan / Kategori Filtresi */}
          <CalendarCategoryFilterCard selectedDomain={selectedDomain} onSelectDomain={setSelectedDomain} />

          {/* 3. Günün Ajandası & Etkinlik Akışı */}
          <CalendarAgendaStreamCard
            dateLabel={formattedDateLabel}
            filterDomain={selectedDomain}
            onAddPlan={() => router.push(`/plan?date=${selectedDateKey}`)}
          />

          {/* 4. Kritik Tarihler & Geri Sayımlar */}
          <CalendarMilestonesCountdownCard />
        </View>
      </Screen>
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1 },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  content: {
    gap: 16,
    paddingBottom: 40,
  },
}));
