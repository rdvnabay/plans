import { useEffect, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import {
  formatClock,
  formatTarget,
  formatTimeOfDay,
  getBlockMinutes,
  isFeedPlanComplete,
  minutesOfIso,
  parseClock,
  type DayActivity,
  type PlanBlock,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { metaFor } from "@/features/activity";
import { INITIAL_FLOW_ACTIVITIES } from "@/features/test4/mockData";
import { mobileTheme, themedStyles } from "@/theme";
import type { DayFlowController, DayView } from "./useDayFlow";
import type { TodayLiveFocusController } from "./useTodayLiveFocus";

const views: readonly {
  value: DayView;
  ariaLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "feed", ariaLabel: "Saatlik akış görünümü", icon: "time-outline" },
  { value: "modules", ariaLabel: "Alanlara göre görünüm", icon: "grid-outline" },
];

export type MetroCategory = "sports" | "book" | "study" | "code" | "routine" | "prayer" | "break" | "free";

export type MetroStationItem = {
  id: string;
  kind: "plan" | "extra" | "demo" | "free";
  title: string;
  category: MetroCategory;
  categoryLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  targetMetric?: string;
  notes?: string;
  isCompleted: boolean;
  isCurrent: boolean;
  rawBlock?: PlanBlock;
  rawActivity?: DayActivity;
  freeSlot?: {
    suggestedDuration: number;
  };
};

export type AreaStationGroup = {
  category: MetroCategory;
  categoryLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  soft: string;
  items: MetroStationItem[];
  doneCount: number;
};

export function getMetroCategoryToken(category: MetroCategory): {
  color: string;
  soft: string;
  text: string;
} {
  switch (category) {
    case "study":
      return {
        color: mobileTheme.colors.info,
        soft: mobileTheme.colors.infoSoft,
        text: mobileTheme.colors.info,
      };
    case "sports":
      return {
        color: mobileTheme.colors.warning,
        soft: mobileTheme.colors.warningSoft,
        text: mobileTheme.colors.warning,
      };
    case "book":
      return {
        color: mobileTheme.colors.primary,
        soft: mobileTheme.colors.primarySoft,
        text: mobileTheme.colors.primary,
      };
    case "code":
      return {
        color: mobileTheme.colors.success,
        soft: mobileTheme.colors.successSoft,
        text: mobileTheme.colors.success,
      };
    case "break":
      return {
        color: mobileTheme.colors.warning,
        soft: mobileTheme.colors.warningSoft,
        text: mobileTheme.colors.warning,
      };
    case "prayer":
      return {
        color: mobileTheme.colors.info,
        soft: mobileTheme.colors.infoSoft,
        text: mobileTheme.colors.info,
      };
    case "free":
      return {
        color: mobileTheme.colors.primary,
        soft: mobileTheme.colors.primarySoft,
        text: mobileTheme.colors.primaryDeep,
      };
    default:
      return {
        color: mobileTheme.colors.textSecondary,
        soft: mobileTheme.colors.surfaceSoft,
        text: mobileTheme.colors.textSecondary,
      };
  }
}

export function getCategoryInfo(block: PlanBlock): {
  category: MetroCategory;
  categoryLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
} {
  if (block.link?.module) {
    switch (block.link.module) {
      case "sports":
        return { category: "sports", categoryLabel: "Spor", icon: "walk-outline" };
      case "library":
        return { category: "book", categoryLabel: "Kitap", icon: "book-outline" };
      case "exams":
        return { category: "study", categoryLabel: "Ders", icon: "school-outline" };
      case "language":
        return { category: "routine", categoryLabel: "Dil", icon: "chatbubble-ellipses-outline" };
      default: {
        const meta = metaFor(block.link.module);
        return { category: "routine", categoryLabel: meta.name, icon: meta.icon as keyof typeof Ionicons.glyphMap };
      }
    }
  }

  const cat = (block.category || "").toLowerCase();
  const title = (block.title || "").toLowerCase();
  const text = `${cat} ${title}`;

  if (
    text.includes("spor") ||
    text.includes("koşu") ||
    text.includes("fitness") ||
    text.includes("antrenman") ||
    text.includes("yürüyüş") ||
    text.includes("sağlık")
  ) {
    return { category: "sports", categoryLabel: block.category || "Spor", icon: "walk-outline" };
  }
  if (
    text.includes("kitap") ||
    text.includes("oku") ||
    text.includes("roman") ||
    text.includes("kütüphane") ||
    text.includes("sayfa")
  ) {
    return { category: "book", categoryLabel: block.category || "Kitap", icon: "book-outline" };
  }
  if (
    text.includes("ders") ||
    text.includes("sınav") ||
    text.includes("matematik") ||
    text.includes("fizik") ||
    text.includes("soru") ||
    text.includes("çalış")
  ) {
    return { category: "study", categoryLabel: block.category || "Ders", icon: "school-outline" };
  }
  if (
    text.includes("kod") ||
    text.includes("yazılım") ||
    text.includes("react") ||
    text.includes("program") ||
    text.includes("develop") ||
    text.includes("api")
  ) {
    return { category: "code", categoryLabel: block.category || "Yazılım", icon: "code-slash-outline" };
  }
  if (
    text.includes("dua") ||
    text.includes("tefekkür") ||
    text.includes("ibadet") ||
    text.includes("namaz") ||
    text.includes("kuran")
  ) {
    return { category: "prayer", categoryLabel: block.category || "İbadet", icon: "moon-outline" };
  }
  if (text.includes("mola") || text.includes("dinlen") || text.includes("yemek") || text.includes("kahve")) {
    return { category: "break", categoryLabel: block.category || "Mola", icon: "cafe-outline" };
  }

  return { category: "routine", categoryLabel: block.category || "Rutin", icon: "sparkles-outline" };
}

export function getFallbackTargetMetric(category: MetroCategory, title: string, durationMinutes: number): string {
  const lower = title.toLowerCase();
  switch (category) {
    case "sports":
      if (lower.includes("koşu") || lower.includes("yürüyüş")) return "5.2 km hafif tempo";
      if (lower.includes("fitness") || lower.includes("antrenman")) return "4 set / 45 dk hedef";
      return "45 dk antrenman · 350 kcal";
    case "book":
      return "22 sayfa okuma";
    case "study":
      if (lower.includes("deneme")) return "1 Deneme Sınavı";
      return "40 Soru Hedefi";
    case "code":
      return "Mimari Geliştirme · 2 Görev";
    case "prayer":
      return "Günün vakti & tesbihat";
    case "break":
      return `${durationMinutes} dk dinlenme molası`;
    case "routine":
    default:
      if (lower.includes("dil") || lower.includes("kelime") || lower.includes("ingilizce")) {
        return "25 Yeni Kelime & Pratik";
      }
      return `${durationMinutes} dk odak hedefi`;
  }
}

const MIN_FREE_SLOT_MINUTES = 20;
const END_OF_DAY_MINUTES = 23 * 60;

export type TodayMetroRouteSectionProps = {
  flow: DayFlowController;
  liveFocus?: TodayLiveFocusController;
  title?: string;
  onOpenSession?: (block: PlanBlock) => void;
  onNowAnchorYChange?: (y: number) => void;
};

export function TodayMetroRouteSection({
  flow,
  liveFocus,
  title,
  onOpenSession,
  onNowAnchorYChange,
}: TodayMetroRouteSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [useDemoFallback, setUseDemoFallback] = useState<boolean>(false);
  const [demoState, setDemoState] = useState<Record<string, boolean>>({});
  const [nowAnchorY, setNowAnchorY] = useState<number | null>(null);

  useEffect(() => {
    if (nowAnchorY !== null) {
      onNowAnchorYChange?.(nowAnchorY);
    }
  }, [nowAnchorY, onNowAnchorYChange]);

  // 1. API'den gelen gerçek verileri Metro İstasyonları formatına eşle
  const apiStations = useMemo<MetroStationItem[]>(() => {
    const items: MetroStationItem[] = [];
    const { feed, isToday, nowMinutes } = flow;

    const canShowFreeSlots = !flow.isPast;
    const effectiveNow =
      isToday && nowMinutes >= 0 && nowMinutes < 24 * 60 ? Math.min(23 * 60 + 55, Math.ceil(nowMinutes / 5) * 5) : null;

    let prevEnd: number | null = null;

    // Saatli akış öğeleri (timeline)
    for (const item of feed.timeline) {
      let itemStart: number | null = null;
      let itemEnd: number | null = null;

      if (item.kind === "plan") {
        const block = item.block;
        itemStart = parseClock(block.start);
        const rawEnd = parseClock(block.end);
        itemEnd = rawEnd ?? (itemStart !== null ? itemStart + (getBlockMinutes(block) || 30) : null);
      } else {
        itemStart = minutesOfIso(item.activity.occurredAt);
        if (itemStart !== null) {
          itemEnd = itemStart + Math.max(15, Math.round(item.activity.durationMinutes || 15));
        }
      }

      // Boş zaman kontrolü (öğeler arasına boş vakit durağı ekleme)
      if (canShowFreeSlots && itemStart !== null) {
        if (prevEnd === null) {
          if (effectiveNow !== null && itemStart - effectiveNow >= MIN_FREE_SLOT_MINUTES) {
            const gap = itemStart - effectiveNow;
            items.push({
              id: `free-now-${effectiveNow}-${itemStart}`,
              kind: "free",
              title: "Şu an boş vakit",
              category: "free",
              categoryLabel: "Müsait",
              icon: "add",
              startTime: formatClock(effectiveNow),
              endTime: formatClock(itemStart),
              startMinutes: effectiveNow,
              endMinutes: itemStart,
              durationMinutes: gap,
              targetMetric: "Plan eklemek için dokun",
              isCompleted: false,
              isCurrent: true,
              freeSlot: { suggestedDuration: gap <= 60 ? gap : 45 },
            });
          }
        } else {
          const gapStart = effectiveNow !== null ? Math.max(prevEnd, effectiveNow) : prevEnd;
          if (itemStart - gapStart >= MIN_FREE_SLOT_MINUTES) {
            const gap = itemStart - gapStart;
            const isNow = effectiveNow !== null && prevEnd <= effectiveNow && itemStart > effectiveNow;
            items.push({
              id: `free-gap-${gapStart}-${itemStart}`,
              kind: "free",
              title: isNow ? "Şu an boş vakit" : "Boş vakit",
              category: "free",
              categoryLabel: "Müsait",
              icon: "add",
              startTime: formatClock(gapStart),
              endTime: formatClock(itemStart),
              startMinutes: gapStart,
              endMinutes: itemStart,
              durationMinutes: gap,
              targetMetric: "Plan eklemek için dokun",
              isCompleted: false,
              isCurrent: isNow,
              freeSlot: { suggestedDuration: gap <= 60 ? gap : 45 },
            });
          }
        }
      }

      if (item.kind === "plan") {
        const block = item.block;
        const isDone = isFeedPlanComplete(item);
        const startMin = itemStart ?? 0;
        const endMin = itemEnd ?? startMin + (getBlockMinutes(block) || 30);
        const duration = getBlockMinutes(block) || Math.max(15, endMin - startMin);
        const isCurrent =
          isToday &&
          (liveFocus?.runningFocusId === block.id || (startMin <= nowMinutes && endMin > nowMinutes && !isDone));
        const catInfo = getCategoryInfo(block);
        const realTargetText = block.target
          ? formatTarget(block.target)
          : item.progress
            ? `${item.progress.value}/${item.progress.target.value} ${formatTarget(item.progress.target)}`
            : undefined;
        const targetText = realTargetText ?? getFallbackTargetMetric(catInfo.category, block.title, duration);
        const attachedActs =
          item.activities.length > 0
            ? item.activities.map(a => `${a.title}${a.detail ? ` (${a.detail})` : ""}`).join(" · ")
            : undefined;

        items.push({
          id: block.id,
          kind: "plan",
          title: block.title,
          category: catInfo.category,
          categoryLabel: catInfo.categoryLabel,
          icon: catInfo.icon,
          startTime: block.start ?? "—",
          endTime: block.end ?? "—",
          startMinutes: startMin,
          endMinutes: endMin,
          durationMinutes: duration,
          targetMetric: targetText,
          notes: attachedActs,
          isCompleted: isDone,
          isCurrent,
          rawBlock: block,
        });
      } else if (item.kind === "extra") {
        const act = item.activity;
        const meta = metaFor(act.module);
        const startMin = itemStart ?? 0;
        const duration = Math.round(act.durationMinutes) || 15;
        const endMin = itemEnd ?? startMin + duration;
        const actCategory = act.module === "sports" ? "sports" : act.module === "library" ? "book" : "routine";
        const targetText = act.detail ?? getFallbackTargetMetric(actCategory, act.title, duration);

        items.push({
          id: `extra-${act.id}`,
          kind: "extra",
          title: act.title,
          category: actCategory,
          categoryLabel: meta.name,
          icon: meta.icon as keyof typeof Ionicons.glyphMap,
          startTime: formatTimeOfDay(act.occurredAt),
          endTime: formatClock(endMin),
          startMinutes: startMin,
          endMinutes: endMin,
          durationMinutes: duration,
          targetMetric: targetText,
          isCompleted: true,
          isCurrent: false,
          rawActivity: act,
        });
      }

      if (itemEnd !== null) {
        prevEnd = prevEnd === null ? itemEnd : Math.max(prevEnd, itemEnd);
      } else if (itemStart !== null) {
        const fallbackEnd = itemStart + 30;
        prevEnd = prevEnd === null ? fallbackEnd : Math.max(prevEnd, fallbackEnd);
      }
    }

    // Son saatli plandan sonra gün bitimine (23:00) kadar boşluk varsa tek bir boş vakit durağı ekle
    if (canShowFreeSlots && feed.timeline.length > 0 && prevEnd !== null) {
      const tailStart = effectiveNow !== null ? Math.max(prevEnd, effectiveNow) : prevEnd;
      if (END_OF_DAY_MINUTES - tailStart >= MIN_FREE_SLOT_MINUTES) {
        const gap = END_OF_DAY_MINUTES - tailStart;
        const isNow = effectiveNow !== null && prevEnd <= effectiveNow;
        items.push({
          id: `free-tail-${tailStart}`,
          kind: "free",
          title: isNow ? "Şu an boş vakit" : "Boş vakit",
          category: "free",
          categoryLabel: "Müsait",
          icon: "add",
          startTime: formatClock(tailStart),
          endTime: "23:00",
          startMinutes: tailStart,
          endMinutes: END_OF_DAY_MINUTES,
          durationMinutes: gap,
          targetMetric: "Plan eklemek için dokun",
          isCompleted: false,
          isCurrent: isNow,
          freeSlot: { suggestedDuration: Math.min(45, gap) },
        });
      }
    }

    // Saatsiz / Gün İçi planlar (anytime)
    for (const item of feed.anytime) {
      if (item.kind === "plan") {
        const block = item.block;
        const isDone = isFeedPlanComplete(item);
        const catInfo = getCategoryInfo(block);
        const duration = getBlockMinutes(block) || 30;
        const realTargetText = block.target ? formatTarget(block.target) : undefined;
        const targetText = realTargetText ?? getFallbackTargetMetric(catInfo.category, block.title, duration);

        items.push({
          id: block.id,
          kind: "plan",
          title: block.title,
          category: catInfo.category,
          categoryLabel: catInfo.categoryLabel,
          icon: catInfo.icon,
          startTime: "Gün içi",
          endTime: "—",
          startMinutes: 9999,
          endMinutes: 9999,
          durationMinutes: duration,
          targetMetric: targetText,
          notes: undefined,
          isCompleted: isDone,
          isCurrent: isToday && liveFocus?.runningFocusId === block.id,
          rawBlock: block,
        });
      }
    }

    return items;
  }, [flow, liveFocus]);

  // Eğer API'de henüz plan yoksa ve demo açık ise INITIAL_FLOW_ACTIVITIES'i kullan
  const stations = useMemo<MetroStationItem[]>(() => {
    if (apiStations.length > 0) return apiStations;
    if (useDemoFallback) {
      return INITIAL_FLOW_ACTIVITIES.map(act => ({
        id: act.id,
        kind: "demo" as const,
        title: act.title,
        category: act.category,
        categoryLabel: act.categoryLabel,
        icon: act.icon,
        startTime: act.startTime,
        endTime: act.endTime,
        startMinutes: act.startMinutes,
        endMinutes: act.endMinutes,
        durationMinutes: act.durationMinutes,
        targetMetric: act.targetMetric,
        notes: act.notes,
        isCompleted: demoState[act.id] ?? act.isCompleted,
        isCurrent: Boolean(act.isCurrent),
      }));
    }
    return [];
  }, [apiStations, useDemoFallback, demoState]);

  const { view, setView } = flow;

  const stationsByArea = useMemo<AreaStationGroup[]>(() => {
    const groupMap = new Map<MetroCategory, AreaStationGroup>();
    for (const st of stations) {
      if (st.kind === "free") continue;
      let group = groupMap.get(st.category);
      if (!group) {
        const tokens = getMetroCategoryToken(st.category);
        group = {
          category: st.category,
          categoryLabel: st.categoryLabel,
          icon: st.icon,
          color: tokens.color,
          soft: tokens.soft,
          items: [],
          doneCount: 0,
        };
        groupMap.set(st.category, group);
      }
      group.items.push(st);
      if (st.isCompleted) {
        group.doneCount += 1;
      }
    }
    return Array.from(groupMap.values());
  }, [stations]);

  const feedStations = useMemo(() => stations.filter(s => s.kind !== "free"), [stations]);
  const totalFeedCount = feedStations.length;
  const doneFeedCount = feedStations.filter(s => s.isCompleted).length;
  const allFeedDone = totalFeedCount > 0 && doneFeedCount === totalFeedCount;
  const totalAreasCount = stationsByArea.length;

  const statusText =
    view === "modules"
      ? totalAreasCount > 0
        ? `${totalAreasCount} hat · ${doneFeedCount}/${totalFeedCount} Bitti`
        : "Hat yok"
      : totalFeedCount > 0
        ? `${doneFeedCount}/${totalFeedCount} Bitti`
        : "Plan yok";

  const hasStatusItems = totalFeedCount > 0;

  const handleToggleStation = (station: MetroStationItem) => {
    if (station.rawBlock) {
      flow.complete(station.rawBlock);
      AccessibilityInfo.announceForAccessibility(
        station.isCompleted ? `${station.title} istasyonu geri alındı.` : `${station.title} istasyonu tamamlandı.`
      );
    } else if (station.kind === "demo") {
      setDemoState(prev => {
        const nextVal = !(prev[station.id] ?? station.isCompleted);
        return { ...prev, [station.id]: nextVal };
      });
    }
  };

  const renderStationRow = (act: MetroStationItem, index: number, isLast: boolean) => {
    if (act.kind === "free") {
      return (
        <View
          key={act.id}
          style={styles.stationRow}
          onLayout={act.isCurrent ? e => setNowAnchorY(e.nativeEvent.layout.y) : undefined}
        >
          {/* Sol: Metro Hattı ve Boş Vakit Durak Noktası */}
          <View style={styles.trackCol}>
            <View
              style={[
                styles.continuousTrackLine,
                index === 0 && styles.continuousTrackLineStart,
                isLast && styles.continuousTrackLineEnd,
                styles.trackLinePending,
              ]}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${act.title}, ${act.startTime} - ${act.endTime}, plan ekle`}
              onPress={() => flow.openPlanForDate()}
              style={[styles.stationNode, styles.stationNodeFree, act.isCurrent && styles.stationNodeFreeCurrent]}
            >
              <Ionicons
                name="add"
                size={act.isCurrent ? 20 : 18}
                color={act.isCurrent ? mobileTheme.colors.primaryDeep : mobileTheme.colors.primary}
              />
            </Pressable>
          </View>

          {/* Sağ: Boş Vakit İstasyon Kartı */}
          <View style={styles.stationContentCol}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${act.title}, ${act.startTime} - ${act.endTime}, plan ekle`}
              onPress={() => flow.openPlanForDate()}
              style={({ pressed }) => [
                styles.stationCard,
                styles.stationCardFree,
                act.isCurrent && styles.stationCardFreeCurrent,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.stationTopRow}>
                <View style={[styles.stationTimeBadge, act.isCurrent && styles.stationTimeBadgeFreeCurrent]}>
                  <Text style={[styles.stationTimeText, act.isCurrent && styles.stationTimeTextFreeCurrent]}>
                    {act.startTime} - {act.endTime}
                  </Text>
                </View>
                <Text style={styles.stationDuration}>{act.durationMinutes} dk</Text>
              </View>

              <Text style={[styles.stationTitle, act.isCurrent && styles.stationTitleCurrent]}>{act.title}</Text>

              <View style={styles.stationMetricRow}>
                <Ionicons
                  name="add-circle-outline"
                  size={13}
                  color={act.isCurrent ? mobileTheme.colors.primaryDeep : mobileTheme.colors.primary}
                />
                <Text
                  style={[
                    styles.stationMetricText,
                    act.isCurrent ? styles.freeSlotMetricTextCurrent : styles.freeSlotMetricText,
                  ]}
                >
                  Plan eklemek için dokun
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      );
    }

    const isExpanded = expandedId === act.id;
    const isTransfer = act.category === "break";
    const actTokens = getMetroCategoryToken(act.category);

    return (
      <View
        key={act.id}
        style={styles.stationRow}
        onLayout={act.isCurrent ? e => setNowAnchorY(e.nativeEvent.layout.y) : undefined}
      >
        {/* Sol: Metro Hattı ve Durak Noktası */}
        <View style={styles.trackCol}>
          {/* Sürekli Dikey Bağlantı Çizgisi */}
          <View
            style={[
              styles.continuousTrackLine,
              index === 0 && styles.continuousTrackLineStart,
              isLast && styles.continuousTrackLineEnd,
              act.isCompleted ? styles.trackLineDone : styles.trackLinePending,
            ]}
          />

          {/* İstasyon Noktası (Node) - Sağdaki içeriğin tam ortalama noktasında */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${act.title} istasyonu`}
            onPress={() => setExpandedId(prev => (prev === act.id ? null : act.id))}
            style={[
              styles.stationNode,
              { borderColor: actTokens.color },
              act.isCompleted && styles.stationNodeDone,
              act.isCurrent && [styles.stationNodeCurrent, { borderColor: actTokens.color }],
              isTransfer && styles.stationNodeTransfer,
            ]}
          >
            {act.isCompleted ? (
              <Ionicons name="checkmark" size={18} color={mobileTheme.colors.onPrimary} />
            ) : (
              <Ionicons name={act.icon} size={act.isCurrent ? 22 : 19} color={actTokens.color} />
            )}
          </Pressable>
        </View>

        {/* Sağ: İstasyon Kartı ve Bilgisi */}
        <View style={styles.stationContentCol}>
          <Pressable
            onPress={() => setExpandedId(prev => (prev === act.id ? null : act.id))}
            style={({ pressed }) => [
              styles.stationCard,
              act.isCurrent && [styles.stationCardCurrent, { borderColor: actTokens.color }],
              act.isCompleted && styles.stationCardDone,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.stationTopRow}>
              <View style={styles.stationTimeBadge}>
                <Text style={[styles.stationTimeText, act.isCurrent && { color: actTokens.color }]}>
                  {act.startTime}
                </Text>
              </View>

              <Text style={styles.stationDuration}>{act.durationMinutes} dk</Text>
            </View>

            <Text
              style={[
                styles.stationTitle,
                act.isCompleted && styles.stationTitleDone,
                act.isCurrent && styles.stationTitleCurrent,
              ]}
            >
              {act.title}
            </Text>

            {act.targetMetric ? (
              <View style={styles.stationMetricRow}>
                <Ionicons
                  name="navigate-outline"
                  size={13}
                  color={act.isCurrent ? actTokens.color : mobileTheme.colors.textSecondary}
                />
                <Text style={styles.stationMetricText}>{act.targetMetric}</Text>
              </View>
            ) : null}

            {/* Genişletilmiş Detaylar ve Butonlar */}
            {isExpanded ? (
              <View style={styles.expandedDetails}>
                {act.notes ? <Text style={styles.expandedNotes}>{act.notes}</Text> : null}

                <View style={styles.expandedBtnRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => handleToggleStation(act)}
                    style={[styles.stationActionBtn, act.isCompleted && styles.stationActionBtnDone]}
                  >
                    <Ionicons
                      name={act.isCompleted ? "checkmark-circle" : "checkbox-outline"}
                      size={16}
                      color={act.isCompleted ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
                    />
                    <Text style={[styles.stationActionBtnText, act.isCompleted && styles.stationActionBtnTextDone]}>
                      {act.isCompleted ? "Geri Al" : "İstasyonu Tamamla"}
                    </Text>
                  </Pressable>

                  {act.rawBlock && onOpenSession ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => onOpenSession(act.rawBlock!)}
                      style={styles.sessionBtn}
                    >
                      <Ionicons name="play" size={14} color={mobileTheme.colors.primary} />
                      <Text style={styles.sessionBtnText}>Oturum</Text>
                    </Pressable>
                  ) : null}

                  {act.rawBlock ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => flow.openBlock(act.rawBlock!)}
                      style={styles.editBtn}
                    >
                      <Ionicons name="create-outline" size={14} color={mobileTheme.colors.textSecondary} />
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Üst Kontrol Şeridi: Başlık + İlerleme Rozeti + Sağ Üstte Saatlik / Alanlar Görünüm Seçici */}
      <View style={styles.controlBar}>
        <View style={styles.contextGroup}>
          <Text numberOfLines={1} style={styles.titleText}>
            {title ?? (flow.isToday ? "Günün akışı" : "Gün akışı")}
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
                  size={15}
                  color={selected ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Alanlara Göre Görünüm */}
      {view === "modules" ? (
        flow.planLoaded && stations.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="grid-outline" size={32} color={mobileTheme.colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Alanlara göre metro hattı bulunmuyor</Text>
            <Text style={styles.emptyMessage}>
              Gününe planlar ekleyerek her alan için ayrı metro hatları oluşturabilirsin.
            </Text>
          </Card>
        ) : (
          <View style={styles.areaMetroListContainer}>
            {stationsByArea.map(group => {
              const allGroupDone = group.doneCount > 0 && group.doneCount === group.items.length;
              return (
                <View key={group.category} style={styles.areaGroupCard}>
                  {/* Hat Başlığı */}
                  <View style={styles.areaGroupHeader}>
                    <View style={[styles.areaGroupIconBadge, { backgroundColor: group.soft }]}>
                      <Ionicons name={group.icon} size={16} color={group.color} />
                    </View>
                    <Text numberOfLines={1} style={styles.areaGroupTitle}>
                      {group.categoryLabel} Hattı
                    </Text>
                    <View style={[styles.areaGroupBadge, allGroupDone && styles.areaGroupBadgeDone]}>
                      <Text style={[styles.areaGroupBadgeText, allGroupDone && styles.areaGroupBadgeTextDone]}>
                        {group.doneCount}/{group.items.length} Durak
                      </Text>
                    </View>
                  </View>

                  {/* Bu Alanın Metro İstasyonları */}
                  <View style={styles.metroTrackContainer}>
                    {group.items.map((act, index) => renderStationRow(act, index, index === group.items.length - 1))}
                  </View>
                </View>
              );
            })}
          </View>
        )
      ) : flow.planLoaded && stations.length === 0 ? (
        /* Saatlik Akış Boş Durumu */
        <Card style={styles.emptyCard}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="subway-outline" size={32} color={mobileTheme.colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>
            {flow.isToday ? "Bugün için metro durağı bulunmuyor" : "Bu gün için metro durağı bulunmuyor"}
          </Text>
          <Text style={styles.emptyMessage}>
            {flow.isPast
              ? "Bu tarihte kaydedilmiş bir plan veya metro durağı bulunmuyor."
              : "Gününe 2–3 plan ekleyerek günlük metro hattını oluşturabilirsin."}
          </Text>

          <View style={styles.emptyActionsRow}>
            {!flow.isPast ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => flow.openPlanForDate()}
                style={styles.emptyActionBtn}
              >
                <Ionicons name="add" size={18} color={mobileTheme.colors.onPrimary} />
                <Text style={styles.emptyActionBtnText}>Plan Ekle</Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={() => setUseDemoFallback(prev => !prev)}
              style={styles.emptyDemoBtn}
            >
              <Ionicons name="flask-outline" size={16} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.emptyDemoBtnText}>
                {useDemoFallback ? "Demoyu Gizle" : "Örnek Metro Hattını Gör"}
              </Text>
            </Pressable>
          </View>
        </Card>
      ) : (
        /* Saatlik Metro Hattı & İstasyonlar */
        <View style={styles.metroTrackContainer}>
          {stations.map((act, index) => renderStationRow(act, index, index === stations.length - 1))}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.xs,
  },
  controlBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: mobileTheme.spacing.sm,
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
    backgroundColor: mobileTheme.colors.surfaceRaised,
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
    width: 32,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
  },
  viewOptionSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  areaMetroListContainer: {
    gap: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.xs,
  },
  areaGroupCard: {
    backgroundColor: mobileTheme.colors.background,
    borderRadius: mobileTheme.radius.lg,
    padding: mobileTheme.spacing.sm,
    gap: mobileTheme.spacing.xs,
  },
  areaGroupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 52 + mobileTheme.spacing.xs,
    paddingRight: mobileTheme.spacing.xs,
    paddingBottom: 6,
  },
  areaGroupIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  areaGroupTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  areaGroupBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  areaGroupBadgeDone: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  areaGroupBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
  },
  areaGroupBadgeTextDone: {
    color: mobileTheme.colors.success,
  },
  metroTrackContainer: {
    paddingVertical: mobileTheme.spacing.xs,
  },
  stationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: mobileTheme.spacing.sm,
    position: "relative",
  },
  trackCol: {
    width: 52,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
    position: "relative",
  },
  continuousTrackLine: {
    position: "absolute",
    top: -mobileTheme.spacing.sm,
    bottom: -mobileTheme.spacing.sm,
    left: 24,
    width: 4,
    zIndex: 1,
  },
  continuousTrackLineStart: {
    top: "50%",
  },
  continuousTrackLineEnd: {
    bottom: "50%",
  },
  trackLineDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  trackLinePending: {
    backgroundColor: mobileTheme.colors.border,
  },
  stationNode: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 2.5,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  stationNodeDone: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  stationNodeCurrent: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    elevation: 4,
  },
  stationNodeTransfer: {
    borderColor: mobileTheme.colors.warning,
  },
  stationNodeFree: {
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.primarySoft,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  stationNodeFreeCurrent: {
    borderWidth: 2.5,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  stationContentCol: {
    flex: 1,
    paddingLeft: mobileTheme.spacing.xs,
  },
  stationCard: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: mobileTheme.spacing.sm,
    gap: 4,
  },
  stationCardCurrent: {
    borderWidth: 1.5,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  stationCardDone: {
    opacity: 0.85,
  },
  stationCardFree: {
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  stationCardFreeCurrent: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  stationTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stationTimeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.xs,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  stationTimeBadgeFreeCurrent: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  stationTimeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  stationTimeTextFreeCurrent: {
    color: mobileTheme.colors.primaryDeep,
  },
  stationDuration: {
    marginLeft: "auto",
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  stationTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    marginTop: 2,
  },
  stationTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  stationTitleCurrent: {
    ...mobileTheme.type.heading,
  },
  stationMetricRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  stationMetricText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  freeSlotMetricText: {
    color: mobileTheme.colors.primary,
  },
  freeSlotMetricTextCurrent: {
    color: mobileTheme.colors.primaryDeep,
  },
  expandedDetails: {
    marginTop: mobileTheme.spacing.xs,
    paddingTop: mobileTheme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    gap: 8,
  },
  expandedNotes: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  expandedBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stationActionBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: mobileTheme.spacing.sm,
  },
  stationActionBtnDone: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  stationActionBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.onPrimary,
  },
  stationActionBtnTextDone: {
    color: mobileTheme.colors.text,
  },
  sessionBtn: {
    minHeight: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 10,
  },
  sessionBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.8,
  },
  emptyCard: {
    padding: mobileTheme.spacing.lg,
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  emptyMessage: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
  },
  emptyActionsRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.sm,
    marginTop: 6,
  },
  emptyActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
  },
  emptyActionBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.onPrimary,
  },
  emptyDemoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  emptyDemoBtnText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
}));
