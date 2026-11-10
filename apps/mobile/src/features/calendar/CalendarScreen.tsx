import { useMemo, useState } from "react";
import { View } from "react-native";
import { fromDateKey, logicalDayKey, type PlanBlock } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
  CalendarAgendaStreamCard,
  CalendarCategoryFilterCard,
  CalendarMonthViewCard,
  type CalendarDomain,
} from "@/features/calendar/widgets";
import { BlockEditorSheet, planActions, usePlanCompletionFeedback, type BlockEditorTarget } from "@/features/plan";
import { themedStyles } from "@/theme";

export function CalendarScreen() {
  const todayKey = useMemo(() => logicalDayKey(new Date()), []);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [selectedDomain, setSelectedDomain] = useState<CalendarDomain>("all");
  const [editorTarget, setEditorTarget] = useState<BlockEditorTarget | null>(null);

  const playCompletionFeedback = usePlanCompletionFeedback();

  const selectedDate = useMemo(() => fromDateKey(selectedDateKey), [selectedDateKey]);

  const formattedDateLabel = useMemo(
    () =>
      selectedDate.toLocaleDateString("tr-TR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    [selectedDate]
  );

  const eyebrowLabel = useMemo(
    () =>
      selectedDate.toLocaleDateString("tr-TR", {
        month: "long",
        year: "numeric",
      }),
    [selectedDate]
  );

  const handleOpenAddForSelectedDate = () => {
    setEditorTarget({ mode: "create", dateKey: selectedDateKey, start: null });
  };

  const handleToggleDone = (block: PlanBlock) => {
    if (!block.done) {
      playCompletionFeedback();
    }
    void planActions.toggleDone(selectedDateKey, block.id);
  };

  return (
    <View style={styles.root}>
      <Screen>
        {/* Header Bar */}
        <ScreenHeader
          eyebrow={eyebrowLabel}
          title="Takvim"
          subtitle="Aylık ajanda ve etkinlikler"
          trailing={
            <View style={styles.headerActions}>
              <IconButton
                icon="today-outline"
                label="Bugüne git"
                variant="plain"
                onPress={() => setSelectedDateKey(todayKey)}
              />
              <IconButton
                icon="add"
                label="Seçili tarihe etkinlik veya plan ekle"
                variant="filled"
                onPress={handleOpenAddForSelectedDate}
              />
            </View>
          }
        />

        <View style={styles.content}>
          {/* 1. İnteraktif Aylık Takvim Görünümü */}
          <CalendarMonthViewCard
            selectedDateKey={selectedDateKey}
            onSelectDate={setSelectedDateKey}
            onAddPlan={handleOpenAddForSelectedDate}
          />

          {/* 2. Alan / Kategori Filtresi */}
          <CalendarCategoryFilterCard selectedDomain={selectedDomain} onSelectDomain={setSelectedDomain} />

          {/* 3. Günün Ajandası & Etkinlik Akışı */}
          <CalendarAgendaStreamCard
            dateKey={selectedDateKey}
            dateLabel={formattedDateLabel}
            filterDomain={selectedDomain}
            onAddPlan={handleOpenAddForSelectedDate}
            onSelectBlock={block => setEditorTarget({ mode: "edit", dateKey: selectedDateKey, block })}
            onToggleDone={handleToggleDone}
          />
        </View>

        {/* Plan / Etkinlik Ekleme ve Düzenleme Paneli */}
        <BlockEditorSheet target={editorTarget} onClose={() => setEditorTarget(null)} />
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
