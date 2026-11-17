import { useState } from "react";
import type { PlanBlock } from "@personalhub/shared";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration, getBlockMinutes } from "@personalhub/shared";
import { ModuleActivityList } from "@/features/activity";
import { mobileTheme, themedStyles } from "@/theme";
import { TodayHourlyTimelineChartCard } from "./TodayHourlyTimelineChartCard";
import type { DayFlowController, DayView } from "./useDayFlow";
import type { TodayLiveFocusController } from "./useTodayLiveFocus";

const views: readonly {
  value: DayView;
  label: string;
  ariaLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "feed", label: "Saatlik", ariaLabel: "Saatlik akış görünümü", icon: "time-outline" },
  { value: "modules", label: "Alanlar", ariaLabel: "Alanlara göre görünüm", icon: "grid-outline" },
];

export type DayFlowSectionProps = {
  flow: DayFlowController;
  /** Başlık (varsayılan "Günün akışı"; seçili tarih etiketiyle birlikte verilebilir). */
  title?: string;
  /** Bugün ekranındaki aktif odak bloğu kimliği. */
  currentId?: string;
  /** Bugün'ün canlı odak kontrolcüsü (akış içi blokta ilerleme ve aksiyonlar için). */
  liveFocus?: TodayLiveFocusController;
  /** Odak yöntemi / süreç panelini açar. */
  onOpenSession?: (block: PlanBlock) => void;
  /** Birleşik planlayıcı kartının alt gövdesi olarak gömülü çalıştığında dış çerçeveyi kaldırır. */
  embedded?: boolean;
  /** Saatlik akışta şu anki zaman noktasının y ofseti değiştiğinde tetiklenir. */
  onNowAnchorYChange?: (y: number) => void;
};

/**
 * Takvim şeridiyle birleşik çalışan "Gün akışı" bölümü:
 * Ara kontrol şeridinde gün bağlamı, ilerleme rozeti ve etiketli görünüm seçiciyi (Saatlik | Alanlar) sunar.
 */
export function DayFlowSection({
  flow,
  title = "Günün akışı",
  currentId,
  liveFocus,
  onOpenSession,
  embedded = false,
  onNowAnchorYChange,
}: DayFlowSectionProps) {
  const [bodyY, setBodyY] = useState(0);
  const {
    isToday,
    isPast,
    nowMinutes,
    wakeMinutes,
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
    openPlanForDate,
  } = flow;

  const canShowFreeSlots = !isPast || feed.timeline.length > 0;

  const totalFeedCount = feed.summary.plans + feed.summary.extras;
  const doneFeedCount = feed.summary.completedPlans + feed.summary.extras;
  const allFeedDone = totalFeedCount > 0 && doneFeedCount === totalFeedCount;

  const totalModuleCount = daySummary.items.length + modulePlanBlocks.length;
  const totalPlanMinutes = modulePlanBlocks.reduce((sum, block) => sum + (getBlockMinutes(block) || 0), 0);
  const totalModuleMinutes = daySummary.totalMinutes + totalPlanMinutes;

  const statusText =
    view === "modules"
      ? totalModuleCount > 0
        ? `${totalModuleCount} öğe${totalModuleMinutes > 0 ? ` · ${formatDuration(totalModuleMinutes)}` : ""}`
        : "Kayıt yok"
      : totalFeedCount > 0
        ? `${doneFeedCount}/${totalFeedCount} Bitti`
        : "Plan yok";

  const hasStatusItems = view === "modules" ? totalModuleCount > 0 : totalFeedCount > 0;

  return (
    <View style={[styles.section, !embedded && styles.standaloneCard]}>
      {/* Ara Kontrol Şeridi: Gün Bağlamı + İlerleme + Görünüm Seçici */}
      <View style={styles.controlBar}>
        <View style={styles.contextGroup}>
          <Text numberOfLines={1} style={styles.titleText}>
            {title}
          </Text>
          <View
            style={[
              styles.statusBadge,
              hasStatusItems && (allFeedDone && view === "feed" ? styles.statusBadgeDone : styles.statusBadgeActive),
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.statusBadgeText,
                hasStatusItems &&
                  (allFeedDone && view === "feed" ? styles.statusBadgeTextDone : styles.statusBadgeTextActive),
              ]}
            >
              {statusText}
            </Text>
          </View>
        </View>

        <View accessibilityRole="tablist" style={styles.viewSwitch}>
          {views.map(option => {
            const selected = option.value === view;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="tab"
                accessibilityLabel={option.ariaLabel}
                accessibilityState={{ selected }}
                hitSlop={{ top: 6, bottom: 6 }}
                onPress={() => setView(option.value)}
                style={({ pressed }) => [
                  styles.viewOption,
                  selected && styles.viewOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={option.icon}
                  size={14}
                  color={selected ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
                />
                <Text
                  textBreakStrategy="simple"
                  numberOfLines={1}
                  style={[styles.viewOptionText, selected && styles.viewOptionTextSelected]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Akış Gövdesi */}
      <View style={[styles.body, embedded && styles.bodyEmbedded]} onLayout={e => setBodyY(e.nativeEvent.layout.y)}>
        {view === "modules" ? (
          <ModuleActivityList
            embedded
            summary={daySummary}
            plans={modulePlanBlocks}
            courseMetaByBlockId={courseMetaByBlockId}
            onToggleDone={complete}
            onPressBlock={openBlock}
            onOpenModules={() => router.push("/areas")}
          />
        ) : planLoaded && !hasEntries ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconBadge}>
              <Ionicons name="calendar-clear-outline" size={22} color={mobileTheme.colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>
              {isPast ? "Bu gün için kayıt yok" : isToday ? "Bugün için plan yok" : "Bu gün için plan yok"}
            </Text>
            <Text style={styles.emptyMessage}>
              {isPast
                ? "Bu tarihte kaydedilmiş bir plan veya alan aktivitesi bulunmuyor. Dilersen geçmiş kaydı ekleyebilirsin."
                : "Günü 2–3 küçük plana böl; başlamak kolaylaşır. Alanlardan girdiğin kayıtlar da burada görünür."}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isPast ? "Kayıt ekle" : isToday ? "Günü planla" : "Plan ekle"}
              onPress={() => openPlanForDate()}
              style={({ pressed }) => [styles.emptyActionBtn, pressed && styles.pressed]}
            >
              <Ionicons name="add-circle-outline" size={16} color={mobileTheme.colors.primaryDeep} />
              <Text style={styles.emptyActionText}>
                {isPast ? "Kayıt ekle" : isToday ? "Günü planla" : "Plan ekle"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <TodayHourlyTimelineChartCard
            embedded
            feed={feed}
            blocks={timelineBlocks}
            courseMetaByBlockId={courseMetaByBlockId}
            nowMinutes={nowMinutes}
            wakeMinutes={wakeMinutes}
            isPast={isPast}
            currentId={isToday ? currentId : undefined}
            liveFocus={isToday ? liveFocus : undefined}
            showFreeSlots={canShowFreeSlots}
            onToggleDone={complete}
            onPressBlock={openBlock}
            onOpenSession={isPast ? undefined : onOpenSession}
            onPressFreeSlot={(startMinutes, durationMinutes) => openPlanForDate({ startMinutes, durationMinutes })}
            onPlan={() => openPlanForDate()}
            onNowAnchorYChange={chartY => onNowAnchorYChange?.(bodyY + chartY)}
          />
        )}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  section: {
    backgroundColor: mobileTheme.colors.background,
  },
  standaloneCard: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  controlBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingTop: 10,
    paddingBottom: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.background,
  },
  contextGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    flexShrink: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  statusBadgeActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primarySoft,
  },
  statusBadgeDone: {
    backgroundColor: mobileTheme.colors.successSoft,
    borderColor: mobileTheme.colors.success,
  },
  statusBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
  },
  statusBadgeTextActive: {
    color: mobileTheme.colors.primaryDeep,
  },
  statusBadgeTextDone: {
    color: mobileTheme.colors.success,
  },
  viewSwitch: {
    flexDirection: "row",
    alignItems: "center",
    padding: 3,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  viewOption: {
    minHeight: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  viewOptionSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  viewOptionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  viewOptionTextSelected: {
    color: mobileTheme.colors.primaryDeep,
  },
  body: {
    padding: 14,
  },
  bodyEmbedded: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  emptyWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    paddingHorizontal: 12,
    gap: 8,
  },
  emptyIconBadge: {
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  emptyTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  emptyMessage: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
  },
  emptyActionBtn: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  emptyActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  pressed: {
    opacity: 0.75,
  },
}));
