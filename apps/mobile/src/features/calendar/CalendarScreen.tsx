import { useCallback, useMemo, useState } from "react";
import { View } from "react-native";
import { useFocusEffect } from "expo-router";
import { addDaysToKey, fromDateKey, logicalDayKey, type PlanBlock } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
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

  const { setActiveDateKey, openQuickAdd } = useQuickAdd();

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
  const isToday = selectedDateKey === todayKey;

  const formattedDateLabel = useMemo(() => {
    const base = selectedDate.toLocaleDateString("tr-TR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    if (isToday) {
      return `Bugün · ${base}`;
    }
    return base;
  }, [selectedDate, isToday]);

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

  const handlePrevDay = () => {
    setSelectedDateKey(prev => addDaysToKey(prev, -1));
  };

  const handleNextDay = () => {
    setSelectedDateKey(prev => addDaysToKey(prev, 1));
  };

  // Plan ekleme operasyonu Bugün sayfasındaki sağ alttaki + butonunun açtığı tekil popup'ı kullanır
  const handleAddBlock = () => {
    openQuickAdd({ dateKey: selectedDateKey });
  };

  return (
    <View style={styles.root}>
      <Screen>
        {/* Header Bar */}
        <ScreenHeader eyebrow={eyebrowLabel} title="Takvim" subtitle="Aylık takvim ve gün akışı" />

        <View style={styles.content}>
          {/* 1. İnteraktif Aylık Takvim Görünümü */}
          <CalendarMonthViewCard selectedDateKey={selectedDateKey} onSelectDate={setSelectedDateKey} />

          {/* 2. Alan / Kategori Filtresi */}
          <CalendarCategoryFilterCard selectedDomain={selectedDomain} onSelectDomain={setSelectedDomain} />

          {/* 3. Günün Akışı (Saatli Akış & Gün İçi Görevler) */}
          <CalendarAgendaStreamCard
            dateKey={selectedDateKey}
            dateLabel={formattedDateLabel}
            filterDomain={selectedDomain}
            onSelectBlock={block => setEditorTarget({ mode: "edit", dateKey: selectedDateKey, block })}
            onToggleDone={handleToggleDone}
            onAddBlock={handleAddBlock}
            onPrevDay={handlePrevDay}
            onNextDay={handleNextDay}
          />
        </View>

        {/* Mevcut Planı Düzenleme Paneli */}
        <BlockEditorSheet target={editorTarget} onClose={() => setEditorTarget(null)} />
        {/* FAB için alt kaydırma payı */}
        <View style={styles.bottomSpacer} />
      </Screen>

      {/* Başparmak hizasında yüzen hızlı plan ekle (FAB) butonu - Bugün sayfasıyla tekleştirilmiş */}
      <FloatingActionButton
        label="Plan ekle"
        hint="Seçili tarihe yeni bir plan ekler"
        onPress={handleAddBlock}
        bottomOffset={20}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  root: {
    flex: 1,
    position: "relative",
  },
  content: {
    paddingBottom: 24,
    gap: 16,
  },
  bottomSpacer: {
    height: 72,
  },
}));
