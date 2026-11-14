import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { IconSegmentedControl } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ModuleActivityList } from "@/features/activity";
import { themedStyles } from "@/theme";
import { TodayHourlyTimelineChartCard } from "./TodayHourlyTimelineChartCard";
import type { DayFlowController, DayView } from "./useDayFlow";

const views: readonly { value: DayView; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "feed", label: "Akış görünümü", icon: "time-outline" },
  { value: "modules", label: "Alanlara göre görünüm", icon: "grid-outline" },
];

export type DayFlowSectionProps = {
  flow: DayFlowController;
  /** Başlık (varsayılan "Gün akışı"; Takvim'de seçili tarih etiketiyle birlikte verilebilir). */
  title?: string;
  /** Bugün ekranındaki aktif odak bloğu kimliği. */
  currentId?: string;
};

/**
 * Bugün ve Takvim ekranlarının ortak "Gün akışı" bölümü:
 * Akış / Alanlara göre görünüm seçici, saatlik çizelge ve boş durum.
 */
export function DayFlowSection({ flow, title = "Gün akışı", currentId }: DayFlowSectionProps) {
  const {
    isToday,
    isPast,
    nowMinutes,
    planLoaded,
    timelineBlocks,
    modulePlanBlocks,
    courseMetaByBlockId,
    feed,
    hasEntries,
    daySummary,
    view,
    setView,
    complete,
    openBlock,
    deleteActivity,
    openPlanForDate,
  } = flow;

  const canPlan = !isPast;

  return (
    <View style={styles.section}>
      <SectionHeader
        title={title}
        trailing={hasEntries ? <IconSegmentedControl options={views} value={view} onChange={setView} /> : null}
      />
      {view === "modules" && hasEntries ? (
        <ModuleActivityList
          summary={daySummary}
          plans={modulePlanBlocks}
          courseMetaByBlockId={courseMetaByBlockId}
          onToggleDone={complete}
          onPressBlock={openBlock}
          onDelete={deleteActivity}
          onOpenModules={() => router.push("/areas")}
        />
      ) : planLoaded && !hasEntries ? (
        <EmptyState
          icon="calendar-clear-outline"
          title={isToday ? "Bugün için plan yok" : "Bu gün için plan yok"}
          message={
            isPast
              ? "Bu tarihte kaydedilmiş bir plan veya alan aktivitesi bulunmuyor."
              : "Günü 2–3 küçük plana böl; başlamak kolaylaşır. Alanlardan girdiğin kayıtlar da burada görünür."
          }
          actionLabel={canPlan ? (isToday ? "Günü planla" : "Plan ekle") : undefined}
          onAction={canPlan ? openPlanForDate : undefined}
        />
      ) : (
        <TodayHourlyTimelineChartCard
          feed={feed}
          blocks={timelineBlocks}
          courseMetaByBlockId={courseMetaByBlockId}
          nowMinutes={nowMinutes}
          currentId={isToday ? currentId : undefined}
          showFreeSlots={canPlan}
          onToggleDone={complete}
          onPressBlock={openBlock}
          onPressFreeSlot={canPlan ? openPlanForDate : undefined}
          onPlan={canPlan ? openPlanForDate : undefined}
          onDeleteActivity={deleteActivity}
        />
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  section: { gap: 8 },
}));
