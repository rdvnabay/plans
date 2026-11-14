import { useCallback, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { addDaysToKey, fromDateKey, logicalDayKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Chip } from "@/components/ui/Chip";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast } from "@/components/ui/UndoToast";
import { CalendarMonthViewCard } from "@/features/calendar/widgets";
import { BlockEditorSheet } from "@/features/plan";
import { useQuickAdd } from "@/features/quick-add";
import { DayFlowSection, useDayFlow } from "@/features/today";
import { mobileTheme, themedStyles } from "@/theme";

type HorizonPreset = {
  id: string;
  label: string;
  dateKey: string;
};

function buildHorizonPresets(todayKey: string): HorizonPreset[] {
  const tomorrowKey = addDaysToKey(todayKey, 1);
  const afterTomorrowKey = addDaysToKey(todayKey, 2);
  const afterTomorrowName = fromDateKey(afterTomorrowKey).toLocaleDateString("tr-TR", { weekday: "long" });

  const dayOfWeek = fromDateKey(todayKey).getDay(); // 0: Pazar, 6: Cumartesi
  const nextWeekKey = addDaysToKey(todayKey, 7);

  const presets: HorizonPreset[] = [
    { id: "tomorrow", label: "Yarın", dateKey: tomorrowKey },
    { id: "after-tomorrow", label: afterTomorrowName, dateKey: afterTomorrowKey },
  ];
  // Pazartesi–Çarşamba günlerinde yaklaşan Cumartesi henüz ilk iki çipte yer almadığından "Hafta sonu" kısayolu eklenir
  if (dayOfWeek >= 1 && dayOfWeek <= 3) {
    presets.push({ id: "weekend", label: "Hafta sonu", dateKey: addDaysToKey(todayKey, 6 - dayOfWeek) });
  }
  presets.push({ id: "next-week", label: "Haftaya", dateKey: nextWeekKey });
  return presets;
}

export function CalendarScreen() {
  const initialTodayKey = useMemo(() => logicalDayKey(new Date()), []);
  const tomorrowKey = useMemo(() => addDaysToKey(initialTodayKey, 1), [initialTodayKey]);
  const [selectedDateKey, setSelectedDateKey] = useState(tomorrowKey);
  const flow = useDayFlow(selectedDateKey);

  const { setActiveDateKey, openQuickAdd } = useQuickAdd();

  useFocusEffect(
    useCallback(() => {
      setActiveDateKey(selectedDateKey);
      return () => {
        setActiveDateKey(null);
      };
    }, [selectedDateKey, setActiveDateKey])
  );

  const selectedDate = useMemo(() => fromDateKey(selectedDateKey), [selectedDateKey]);
  const horizonPresets = useMemo(() => buildHorizonPresets(flow.todayKey), [flow.todayKey]);
  const currentTomorrowKey = useMemo(() => addDaysToKey(flow.todayKey, 1), [flow.todayKey]);

  const sectionTitle = useMemo(() => {
    const base = selectedDate.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
    });
    if (flow.isToday) {
      return `Gün akışı · Bugün · ${base}`;
    }
    if (selectedDateKey === currentTomorrowKey) {
      return `Gün akışı · Yarın · ${base}`;
    }
    return `Gün akışı · ${base}`;
  }, [selectedDate, selectedDateKey, flow.isToday, currentTomorrowKey]);

  const eyebrowLabel = useMemo(
    () =>
      selectedDate.toLocaleDateString("tr-TR", {
        month: "long",
        year: "numeric",
      }),
    [selectedDate]
  );

  const handleAddBlock = () => {
    openQuickAdd({ dateKey: selectedDateKey });
  };

  return (
    <View style={styles.root}>
      <Screen>
        {/* Header Bar */}
        <ScreenHeader eyebrow={eyebrowLabel} title="Takvim" subtitle="İleri tarih planlama ve gün akışı" />

        <View style={styles.content}>
          {/* 1. İnteraktif Aylık Takvim Görünümü */}
          <CalendarMonthViewCard selectedDateKey={selectedDateKey} onSelectDate={setSelectedDateKey} />

          {/* 2. Hızlı İleri Tarih Kısayol Çipleri */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizonRow}>
            {horizonPresets.map(preset => (
              <Chip
                key={preset.id}
                label={preset.label}
                selected={selectedDateKey === preset.dateKey}
                onPress={() => setSelectedDateKey(preset.dateKey)}
              />
            ))}
          </ScrollView>

          {flow.activitiesQuery.isError ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => void flow.activitiesQuery.refetch()}
              style={styles.notice}
            >
              <Ionicons name="cloud-offline-outline" size={18} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.noticeText}>Kayıtlar alınamadı. Yenilemek için dokun.</Text>
            </Pressable>
          ) : null}

          {/* 3. Seçili Günün Akışı (Bugün ekranıyla birebir aynı arayüz ve seçenekler) */}
          <DayFlowSection flow={flow} title={sectionTitle} />
        </View>

        <BlockEditorSheet
          target={flow.editor}
          onClose={() => flow.setEditor(null)}
          onMoveToTomorrow={flow.moveToTomorrow}
          onCompletionFeedback={flow.playCompletionFeedback}
          onLogged={flow.handleEditorLogged}
        />
        <UndoToast toast={flow.toast} onDismiss={flow.dismissToast} />
        {/* FAB için alt kaydırma payı */}
        <View style={styles.bottomSpacer} />
      </Screen>

      {!flow.isPast ? (
        <FloatingActionButton
          label="Plan ekle"
          hint="Seçili tarihe yeni bir plan ekler"
          onPress={handleAddBlock}
          bottomOffset={20}
        />
      ) : null}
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
  horizonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  notice: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  noticeText: {
    flex: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  bottomSpacer: {
    height: 72,
  },
}));
