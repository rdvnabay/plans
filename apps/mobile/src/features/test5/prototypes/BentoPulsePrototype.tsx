import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { LAB_MONTH_NAMES } from "../mockData";
import type { AgendaLabEvent, AgendaPrototypeProps } from "../types";

type BentoFocusKey = "all" | "bill" | "academy" | "calendar";

export function BentoPulsePrototype({
  events,
  selectedYear,
  selectedMonth,
  periodMode,
  onChangePeriodMode,
  onPrevMonth,
  onNextMonth,
  onToggleComplete,
}: AgendaPrototypeProps) {
  const [bentoFilter, setBentoFilter] = useState<BentoFocusKey>("all");
  const [viewMode, setViewMode] = useState<"timeline" | "grouped">("timeline");

  const periodEvents = useMemo(
    () =>
      periodMode === "year"
        ? events.filter(e => e.year === selectedYear)
        : events.filter(e => e.year === selectedYear && e.month === selectedMonth),
    [events, periodMode, selectedYear, selectedMonth]
  );

  const stats = useMemo(() => {
    const bills = periodEvents.filter(e => e.category === "bill");
    const totalBillAmount = bills.filter(e => !e.isCompleted).reduce((acc, item) => acc + (item.amount ?? 0), 0);

    const exams = periodEvents.filter(e => e.category === "exam");
    const homeworks = periodEvents.filter(e => e.category === "homework");
    const calendars = periodEvents.filter(e => e.category === "calendar");
    const completed = periodEvents.filter(e => e.isCompleted).length;
    const pending = periodEvents.length - completed;
    const progressPct = periodEvents.length > 0 ? Math.round((completed / periodEvents.length) * 100) : 0;

    return {
      total: periodEvents.length,
      pending,
      completed,
      progressPct,
      billCount: bills.length,
      totalBillAmount,
      examCount: exams.length,
      hwCount: homeworks.length,
      academicCount: exams.length + homeworks.length,
      calendarCount: calendars.length,
    };
  }, [periodEvents]);

  const filteredEvents = useMemo(() => {
    switch (bentoFilter) {
      case "bill":
        return periodEvents.filter(e => e.category === "bill");
      case "academy":
        return periodEvents.filter(e => e.category === "exam" || e.category === "homework");
      case "calendar":
        return periodEvents.filter(e => e.category === "calendar");
      default:
        return periodEvents;
    }
  }, [periodEvents, bentoFilter]);

  const groupedByArea = useMemo(() => {
    const map = new Map<string, AgendaLabEvent[]>();
    filteredEvents.forEach(ev => {
      const list = map.get(ev.areaTitle) ?? [];
      list.push(ev);
      map.set(ev.areaTitle, list);
    });
    return Array.from(map.entries());
  }, [filteredEvents]);

  return (
    <View style={styles.container}>
      {/* Kompakt Dönem Gezgini */}
      <View style={styles.topHeaderBar}>
        <View style={styles.monthControls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Önceki ay"
            onPress={onPrevMonth}
            style={styles.navCircle}
          >
            <Ionicons name="chevron-back" size={16} color={mobileTheme.colors.text} />
          </Pressable>
          <Text style={styles.periodHeading}>
            {periodMode === "year"
              ? `${selectedYear} Yıllık Bento`
              : `${LAB_MONTH_NAMES[selectedMonth]} ${selectedYear}`}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sonraki ay"
            onPress={onNextMonth}
            style={styles.navCircle}
          >
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.text} />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => onChangePeriodMode(periodMode === "year" ? "month" : "year")}
          style={[styles.modeSwitchPill, periodMode === "year" && styles.modeSwitchPillActive]}
        >
          <Ionicons
            name="analytics-outline"
            size={14}
            color={periodMode === "year" ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
          />
          <Text style={[styles.modeSwitchText, periodMode === "year" && styles.modeSwitchTextActive]}>
            {periodMode === "year" ? "Aylık Bakış" : `${selectedYear} Genel`}
          </Text>
        </Pressable>
      </View>

      {/* 2x2 İnteraktif Bento Değerlendirme Izgarası (Hem İstatistik Hem Filtre) */}
      <View style={styles.bentoGrid}>
        {/* Kutu 1: Dönem Nabzı (Tümü) */}
        <Pressable
          accessibilityRole="button"
          onPress={() => setBentoFilter("all")}
          style={[styles.bentoTile, bentoFilter === "all" && styles.bentoTileSelected]}
        >
          <View style={styles.bentoTopRow}>
            <View style={[styles.bentoIconWrap, { backgroundColor: mobileTheme.colors.primarySoft }]}>
              <Ionicons name="layers-outline" size={16} color={mobileTheme.colors.primary} />
            </View>
            <Text style={styles.bentoPercent}>%{stats.progressPct} Bitti</Text>
          </View>
          <Text style={styles.bentoBigValue}>{stats.pending} Yaklaşan</Text>
          <Text style={styles.bentoLabel}>Toplam {stats.total} kayıt · Tümü</Text>
        </Pressable>

        {/* Kutu 2: Finansal Yük (Faturalar) */}
        <Pressable
          accessibilityRole="button"
          onPress={() => setBentoFilter(prev => (prev === "bill" ? "all" : "bill"))}
          style={[styles.bentoTile, bentoFilter === "bill" && styles.bentoTileSelected]}
        >
          <View style={styles.bentoTopRow}>
            <View style={[styles.bentoIconWrap, { backgroundColor: mobileTheme.colors.warningSoft }]}>
              <Ionicons name="receipt-outline" size={16} color={mobileTheme.colors.warning} />
            </View>
            <Text style={styles.bentoSubTag}>{stats.billCount} Fatura</Text>
          </View>
          <Text style={styles.bentoBigValue}>{stats.totalBillAmount.toLocaleString("tr-TR")} ₺</Text>
          <Text style={styles.bentoLabel}>Bekleyen ödeme yükü</Text>
        </Pressable>

        {/* Kutu 3: Akademik Gündem (Sınav & Ödev) */}
        <Pressable
          accessibilityRole="button"
          onPress={() => setBentoFilter(prev => (prev === "academy" ? "all" : "academy"))}
          style={[styles.bentoTile, bentoFilter === "academy" && styles.bentoTileSelected]}
        >
          <View style={styles.bentoTopRow}>
            <View style={[styles.bentoIconWrap, { backgroundColor: mobileTheme.colors.infoSoft }]}>
              <Ionicons name="school-outline" size={16} color={mobileTheme.colors.info} />
            </View>
            <Text style={styles.bentoSubTag}>Akademi</Text>
          </View>
          <Text style={styles.bentoBigValue}>{stats.academicCount} Akademik</Text>
          <Text style={styles.bentoLabel}>
            {stats.examCount} sınav · {stats.hwCount} ödev teslimi
          </Text>
        </Pressable>

        {/* Kutu 4: Zaman & Rutinler (Takvim) */}
        <Pressable
          accessibilityRole="button"
          onPress={() => setBentoFilter(prev => (prev === "calendar" ? "all" : "calendar"))}
          style={[styles.bentoTile, bentoFilter === "calendar" && styles.bentoTileSelected]}
        >
          <View style={styles.bentoTopRow}>
            <View style={[styles.bentoIconWrap, { backgroundColor: mobileTheme.colors.successSoft }]}>
              <Ionicons name="calendar-outline" size={16} color={mobileTheme.colors.success} />
            </View>
            <Text style={styles.bentoSubTag}>Rutinler</Text>
          </View>
          <Text style={styles.bentoBigValue}>{stats.calendarCount} Etkinlik</Text>
          <Text style={styles.bentoLabel}>Değerlendirme & planlar</Text>
        </Pressable>
      </View>

      {/* Liste Başlığı + İkon Görünüm Seçici (Önce Akış, Sonra Alanlar) */}
      <View style={styles.listControlRow}>
        <Text style={styles.listHeading}>
          {bentoFilter === "all"
            ? "Tüm Dönem Kayıtları"
            : bentoFilter === "bill"
              ? "Fatura & Ödeme Kayıtları"
              : bentoFilter === "academy"
                ? "Sınav & Ödev Takvimi"
                : "Takvim & Rutin Kayıtları"}{" "}
          ({filteredEvents.length})
        </Text>

        <View style={styles.viewSwitch}>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="Akış görünümü"
            accessibilityState={{ selected: viewMode === "timeline" }}
            onPress={() => setViewMode("timeline")}
            style={[styles.viewOption, viewMode === "timeline" && styles.viewOptionSelected]}
          >
            <Ionicons
              name="time-outline"
              size={15}
              color={viewMode === "timeline" ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
            />
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="Alanlar görünümü"
            accessibilityState={{ selected: viewMode === "grouped" }}
            onPress={() => setViewMode("grouped")}
            style={[styles.viewOption, viewMode === "grouped" && styles.viewOptionSelected]}
          >
            <Ionicons
              name="grid-outline"
              size={15}
              color={viewMode === "grouped" ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {/* Liste İçeriği */}
      {filteredEvents.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>Bu Bento modülünde kayıt bulunmuyor.</Text>
        </Card>
      ) : viewMode === "timeline" ? (
        <View style={styles.cardsStack}>
          {filteredEvents.map(item => (
            <Pressable
              key={item.id}
              onPress={() => onToggleComplete(item.id)}
              style={[styles.itemCard, item.isCompleted && styles.itemCardDone]}
            >
              <View style={styles.checkCircle}>
                <Ionicons
                  name={item.isCompleted ? "checkmark-circle" : "ellipse-outline"}
                  size={20}
                  color={item.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                />
              </View>
              <View style={styles.itemBody}>
                <Text style={[styles.itemTitle, item.isCompleted && styles.itemTitleDone]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.itemMeta} numberOfLines={1}>
                  {item.dateLabel} · {item.subtitle}
                </Text>
              </View>
              <View style={styles.itemRight}>
                {item.amount !== undefined && (
                  <Text style={styles.itemAmount}>{item.amount.toLocaleString("tr-TR")} ₺</Text>
                )}
                <Text style={styles.itemRemaining}>{item.isCompleted ? "Bitti" : item.remainingLabel}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.cardsStack}>
          {groupedByArea.map(([areaName, list]) => (
            <Card key={areaName} style={styles.groupBox}>
              <Text style={styles.groupHeading}>
                {areaName} ({list.length})
              </Text>
              {list.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => onToggleComplete(item.id)}
                  style={[styles.groupItemRow, item.isCompleted && styles.itemCardDone]}
                >
                  <Ionicons
                    name={item.isCompleted ? "checkmark-circle" : item.icon}
                    size={17}
                    color={item.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
                  />
                  <Text style={[styles.itemTitle, { flex: 1 }, item.isCompleted && styles.itemTitleDone]}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemRemaining}>{item.dateLabel}</Text>
                </Pressable>
              ))}
            </Card>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.sm,
  },
  topHeaderBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surface,
    padding: 10,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  monthControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  periodHeading: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  modeSwitchPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  modeSwitchPillActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  modeSwitchText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  modeSwitchTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  bentoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 8,
  },
  bentoTile: {
    width: "48.8%",
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    padding: 12,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  bentoTileSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  bentoTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  bentoIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  bentoPercent: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  bentoSubTag: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  bentoBigValue: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  bentoLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  listControlRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listHeading: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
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
  cardsStack: {
    gap: 8,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 11,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  itemCardDone: {
    opacity: 0.55,
  },
  checkCircle: {
    width: 24,
    alignItems: "center",
  },
  itemBody: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  itemTitleDone: {
    textDecorationLine: "line-through",
  },
  itemMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  itemRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  itemAmount: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
  },
  itemRemaining: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  groupBox: {
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  groupHeading: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
  },
  groupItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  emptyCard: {
    padding: mobileTheme.spacing.md,
    alignItems: "center",
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
}));
