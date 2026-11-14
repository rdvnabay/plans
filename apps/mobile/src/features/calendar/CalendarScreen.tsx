import { useCallback, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { fromDateKey, logicalDayKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast } from "@/components/ui/UndoToast";
import { CalendarMonthViewCard } from "@/features/calendar/widgets";
import { BlockEditorSheet } from "@/features/plan";
import { useQuickAdd } from "@/features/quick-add";
import { DayFlowSection, useDayFlow } from "@/features/today";
import { mobileTheme, themedStyles } from "@/theme";

export function CalendarScreen() {
  const initialTodayKey = useMemo(() => logicalDayKey(new Date()), []);
  const [selectedDateKey, setSelectedDateKey] = useState(initialTodayKey);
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

  const sectionTitle = useMemo(() => {
    const base = selectedDate.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
    });
    return flow.isToday ? `Gün akışı · Bugün` : `Gün akışı · ${base}`;
  }, [selectedDate, flow.isToday]);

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
        <ScreenHeader eyebrow={eyebrowLabel} title="Takvim" subtitle="Aylık takvim ve gün akışı" />

        <View style={styles.content}>
          {/* 1. İnteraktif Aylık Takvim Görünümü */}
          <CalendarMonthViewCard selectedDateKey={selectedDateKey} onSelectDate={setSelectedDateKey} />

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

          {/* 2. Günün Akışı (Bugün ekranıyla birebir aynı arayüz ve seçenekler) */}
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
