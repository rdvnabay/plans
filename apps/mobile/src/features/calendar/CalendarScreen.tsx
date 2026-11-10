import { useCallback, useMemo, useState } from "react";
import { View } from "react-native";
import { useFocusEffect } from "expo-router";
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
import { useQuickAdd } from "@/features/quick-add/QuickAddProvider";
import { themedStyles } from "@/theme";

export function CalendarScreen() {
  const todayKey = useMemo(() => logicalDayKey(new Date()), []);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [selectedDomain, setSelectedDomain] = useState<CalendarDomain>("all");
  const [editorTarget, setEditorTarget] = useState<BlockEditorTarget | null>(null);

  const { setActiveDateKey } = useQuickAdd();

  useFocusEffect(
    useCallback(() => {
      setActiveDateKey(selectedDateKey);
      return () => {
        setActiveDateKey(null);
      };
    }, [selectedDateKey, setActiveDateKey])
  );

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
            <IconButton
              icon="today-outline"
              label="Bugüne git"
              variant="plain"
              onPress={() => setSelectedDateKey(todayKey)}
            />
          }
        />

        <View style={styles.content}>
          {/* 1. İnteraktif Aylık Takvim Görünümü */}
          <CalendarMonthViewCard
            selectedDateKey={selectedDateKey}
            onSelectDate={setSelectedDateKey}
          />

          {/* 2. Alan / Kategori Filtresi */}
          <CalendarCategoryFilterCard selectedDomain={selectedDomain} onSelectDomain={setSelectedDomain} />

          {/* 3. Günün Ajandası & Etkinlik Akışı */}
          <CalendarAgendaStreamCard
            dateKey={selectedDateKey}
            dateLabel={formattedDateLabel}
            filterDomain={selectedDomain}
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
  content: {
    gap: 16,
    paddingBottom: 40,
  },
}));
