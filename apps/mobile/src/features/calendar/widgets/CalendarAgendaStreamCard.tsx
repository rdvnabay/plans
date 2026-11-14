import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration, getBlockMinutes, parseClock, type DayActivity, type PlanBlock } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { useDayActivities } from "@/features/activity";
import {
  CalendarCategoryFilterCard,
  type CalendarDomain,
} from "@/features/calendar/widgets/CalendarCategoryFilterCard";
import { useDayPlan } from "@/features/plan";
import { mobileTheme, themedStyles } from "@/theme";

type CalendarAgendaStreamCardProps = {
  dateKey: string;
  dateLabel: string;
  filterDomain: CalendarDomain;
  onSelectDomain?: (domain: CalendarDomain) => void;
  onSelectBlock?: (block: PlanBlock) => void;
  onToggleDone?: (block: PlanBlock) => void;
  onAddBlock?: () => void;
  onPrevDay?: () => void;
  onNextDay?: () => void;
};

export function matchDomain(block: PlanBlock, domain: CalendarDomain): boolean {
  if (domain === "all") return true;
  const mod = block.link?.module;
  const cat = (block.category || "").toLowerCase();

  if (domain === "exam") {
    return mod === "exams" || cat.includes("sınav") || cat.includes("ders") || cat.includes("exam");
  }
  if (domain === "sports") {
    return mod === "sports" || cat.includes("spor") || cat.includes("fitness") || cat.includes("koşu");
  }
  if (domain === "books") {
    return mod === "library" || cat.includes("kitap") || cat.includes("okuma") || cat.includes("book");
  }
  if (domain === "work") {
    return (
      cat.includes("çalışma") ||
      cat.includes("work") ||
      cat.includes("proje") ||
      cat.includes("odak") ||
      cat.includes("iş")
    );
  }
  return true;
}

export function matchActivityDomain(activity: DayActivity, domain: CalendarDomain): boolean {
  if (domain === "all") return true;
  if (domain === "exam") return activity.module === "exams";
  if (domain === "sports") return activity.module === "sports";
  if (domain === "books") return activity.module === "library";
  if (domain === "work") return activity.module === "tech";
  return true;
}

export function getBlockDomain(block: PlanBlock): { domain: CalendarDomain; label: string } {
  const mod = block.link?.module;
  const cat = (block.category || "").toLowerCase();

  if (mod === "exams" || cat.includes("sınav") || cat.includes("ders")) {
    return { domain: "exam", label: block.category || "Sınav" };
  }
  if (mod === "sports" || cat.includes("spor") || cat.includes("fitness")) {
    return { domain: "sports", label: block.category || "Spor" };
  }
  if (mod === "library" || cat.includes("kitap") || cat.includes("okuma")) {
    return { domain: "books", label: block.category || "Kitap" };
  }
  if (cat.includes("çalışma") || cat.includes("iş") || cat.includes("proje") || cat.includes("odak")) {
    return { domain: "work", label: block.category || "Çalışma" };
  }
  return { domain: "all", label: block.category || "Genel" };
}

function getDomainColor(domain: CalendarDomain) {
  switch (domain) {
    case "exam":
      return mobileTheme.colors.primary;
    case "sports":
      return mobileTheme.colors.success;
    case "books":
      return mobileTheme.colors.accent;
    case "work":
      return mobileTheme.colors.warning;
    default:
      return mobileTheme.colors.textSecondary;
  }
}

function isTimedBlock(block: PlanBlock): boolean {
  return Boolean(block.start && block.end && parseClock(block.start) !== null && parseClock(block.end) !== null);
}

function formatBlockTime(block: PlanBlock): string {
  if (block.start && block.end) {
    return `${block.start} - ${block.end}`;
  }
  if (block.start) {
    return block.start;
  }
  return "Gün içi";
}

function formatActivityModule(mod: string): string {
  switch (mod) {
    case "exams":
      return "Sınav";
    case "sports":
      return "Spor";
    case "library":
      return "Kitap";
    case "tech":
      return "Çalışma";
    default:
      return mod ? mod.charAt(0).toUpperCase() + mod.slice(1) : "Aktivite";
  }
}

export function CalendarAgendaStreamCard({
  dateKey,
  dateLabel,
  filterDomain,
  onSelectDomain,
  onSelectBlock,
  onToggleDone,
  onAddBlock,
  onPrevDay,
  onNextDay,
}: CalendarAgendaStreamCardProps) {
  const plan = useDayPlan(dateKey);
  const activities = useDayActivities(dateKey);
  const blocks = useMemo(() => plan?.activities ?? [], [plan?.activities]);

  const filteredBlocks = useMemo(() => {
    if (filterDomain === "all") return blocks;
    return blocks.filter(block => matchDomain(block, filterDomain));
  }, [blocks, filterDomain]);

  // Saatsiz / İleri tarihli saat tahmini yapılmayan planlar (Anytime)
  const anytimeBlocks = useMemo(() => {
    return filteredBlocks.filter(block => !isTimedBlock(block));
  }, [filteredBlocks]);

  // Saatli planlar (Zaman akışı - Timeline)
  const timedBlocks = useMemo(() => {
    return filteredBlocks
      .filter(block => isTimedBlock(block))
      .sort((a, b) => (a.start || "").localeCompare(b.start || ""));
  }, [filteredBlocks]);

  // Varsa o güne ait aktiviteler
  const filteredActivities = useMemo(() => {
    const list = activities.data ?? [];
    if (filterDomain === "all") return list;
    return list.filter(act => matchActivityDomain(act, filterDomain));
  }, [activities.data, filterDomain]);

  const totalCount = filteredBlocks.length;
  const completedCount = useMemo(() => filteredBlocks.filter(b => Boolean(b.done)).length, [filteredBlocks]);
  const isAllDone = totalCount > 0 && completedCount === totalCount;
  const totalItemCount = totalCount + filteredActivities.length;

  return (
    <Card style={styles.card}>
      {/* Başlık, Tarih Navigasyonu ve Filtre Bölümü */}
      <View style={styles.headerBlock}>
        {/* Üst Satır: Başlık & Tamamlanma Rozeti */}
        <View style={styles.headerTopRow}>
          <View style={styles.titleGroup}>
            <View style={styles.iconBadge}>
              <Ionicons name="time-outline" size={18} color={mobileTheme.colors.primary} />
            </View>
            <Text style={styles.cardTitle}>Günün Akışı</Text>
          </View>

          {/* Tamamlanma Rozeti */}
          {totalCount > 0 && (
            <View style={[styles.countBadge, isAllDone && styles.countBadgeSuccess]}>
              {isAllDone && (
                <Ionicons name="checkmark-done" size={12} color={mobileTheme.colors.success} style={styles.doneIcon} />
              )}
              <Text style={[styles.countText, isAllDone && styles.countTextSuccess]}>
                {completedCount}/{totalCount} Tamamlandı
              </Text>
            </View>
          )}
        </View>

        {/* Alt Satır: Seçili Tarih & Gün Değiştirme Butonları */}
        <View style={styles.dateNavRow}>
          <Text style={styles.cardSubtitle} numberOfLines={1}>
            {dateLabel}
          </Text>

          {onPrevDay && onNextDay && (
            <View style={styles.dayShiftGroup}>
              <Pressable
                hitSlop={8}
                onPress={onPrevDay}
                style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Önceki gün"
              >
                <Ionicons name="chevron-back" size={15} color={mobileTheme.colors.textMuted} />
              </Pressable>
              <Pressable
                hitSlop={8}
                onPress={onNextDay}
                style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Sonraki gün"
              >
                <Ionicons name="chevron-forward" size={15} color={mobileTheme.colors.textMuted} />
              </Pressable>
            </View>
          )}
        </View>

        {/* Alan / Kategori Filtresi */}
        {onSelectDomain && (
          <View style={styles.filterRow}>
            <CalendarCategoryFilterCard selectedDomain={filterDomain} onSelectDomain={onSelectDomain} />
          </View>
        )}
      </View>

      {totalItemCount === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="calendar-outline" size={28} color={mobileTheme.colors.textMuted} />
          </View>
          <Text style={styles.emptyText}>
            {filterDomain === "all"
              ? "Bu tarihe ait henüz bir plan veya aktivite yok."
              : "Bu filtreye uygun plan veya aktivite bulunamadı."}
          </Text>

          {onAddBlock && (
            <Pressable
              onPress={onAddBlock}
              style={({ pressed }) => [styles.emptyAddBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Bu güne plan ekle"
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.onPrimary} />
              <Text style={styles.emptyAddBtnText}>Plan Ekle</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <View style={styles.streamContainer}>
          {/* 1. BÖLÜM: Gün İçi Görevler & Hedefler (Saat Tahmini Olmayanlar) */}
          {anytimeBlocks.length > 0 && (
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleWithDot}>
                  <View style={[styles.sectionDot, { backgroundColor: mobileTheme.colors.accent }]} />
                  <Text style={styles.sectionTitle}>Gün İçi Hedefler & Görevler</Text>
                </View>
                <View style={styles.sectionBadge}>
                  <Text style={styles.sectionBadgeText}>{anytimeBlocks.length} Görev</Text>
                </View>
              </View>

              <View style={styles.anytimeList}>
                {anytimeBlocks.map(item => {
                  const isDone = Boolean(item.done);
                  const { domain, label: domainLabel } = getBlockDomain(item);
                  const domainColor = getDomainColor(domain);

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => onSelectBlock?.(item)}
                      style={({ pressed }) => [styles.anytimeItemCard, pressed && styles.pressed]}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.title}, Gün içi hedef, ${isDone ? "Tamamlandı" : "Tamamlanmadı"}`}
                    >
                      <Pressable
                        hitSlop={8}
                        onPress={() => onToggleDone?.(item)}
                        style={styles.checkCol}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: isDone }}
                        accessibilityLabel={isDone ? "Tamamlanmadı olarak işaretle" : "Tamamlandı olarak işaretle"}
                      >
                        <Ionicons
                          name={isDone ? "checkmark-circle" : "ellipse-outline"}
                          size={22}
                          color={isDone ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                        />
                      </Pressable>

                      <View style={styles.anytimeContentCol}>
                        <View style={styles.metaRow}>
                          <View style={styles.domainBadge}>
                            <Text style={[styles.domainText, { color: domainColor }]}>{domainLabel}</Text>
                          </View>
                          <View style={styles.flexiBadge}>
                            <Ionicons name="sunny-outline" size={11} color={mobileTheme.colors.textSecondary} />
                            <Text style={styles.flexiBadgeText}>Saat serbest</Text>
                          </View>
                          {item.target && (
                            <View style={styles.targetBadge}>
                              <Text style={styles.targetBadgeText}>
                                Hedef: {item.target.value} {item.target.unit}
                              </Text>
                            </View>
                          )}
                        </View>

                        <Text numberOfLines={2} style={[styles.itemTitle, isDone && styles.itemTitleDone]}>
                          {item.title}
                        </Text>
                      </View>

                      <View style={styles.arrowCol}>
                        <Ionicons name="create-outline" size={16} color={mobileTheme.colors.textMuted} />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {/* 2. BÖLÜM: Zaman Akışı (Saatli Planlar) */}
          {timedBlocks.length > 0 && (
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleWithDot}>
                  <View style={[styles.sectionDot, { backgroundColor: mobileTheme.colors.primary }]} />
                  <Text style={styles.sectionTitle}>Zaman Akışı</Text>
                </View>
                <View style={styles.sectionBadge}>
                  <Text style={styles.sectionBadgeText}>{timedBlocks.length} Saatli</Text>
                </View>
              </View>

              <View style={styles.timelineList}>
                {timedBlocks.map((item, index) => {
                  const isDone = Boolean(item.done);
                  const { domain, label: domainLabel } = getBlockDomain(item);
                  const domainColor = getDomainColor(domain);
                  const timeText = formatBlockTime(item);
                  const duration = getBlockMinutes(item);
                  const isLast = index === timedBlocks.length - 1;

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => onSelectBlock?.(item)}
                      style={({ pressed }) => [styles.timelineItemRow, pressed && styles.pressed]}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.title}, ${timeText}, ${isDone ? "Tamamlandı" : "Tamamlanmadı"}`}
                    >
                      {/* Sol Zaman Göstergesi & Çizgisi */}
                      <View style={styles.timelineLeftTrack}>
                        <Text style={styles.timelineStartText}>{item.start}</Text>
                        <View
                          style={[
                            styles.timelineDot,
                            { backgroundColor: isDone ? mobileTheme.colors.success : domainColor },
                          ]}
                        />
                        {!isLast && <View style={styles.timelineTrackLine} />}
                      </View>

                      {/* Sağ Kart Gövdesi */}
                      <View style={styles.timelineBlockCard}>
                        <View style={styles.timelineBlockHeader}>
                          <View style={styles.metaRow}>
                            <View style={styles.domainBadge}>
                              <Text style={[styles.domainText, { color: domainColor }]}>{domainLabel}</Text>
                            </View>
                            <Text style={styles.durationText}>
                              {timeText} ({formatDuration(duration)})
                            </Text>
                          </View>

                          <Pressable
                            hitSlop={8}
                            onPress={() => onToggleDone?.(item)}
                            style={styles.checkCol}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: isDone }}
                            accessibilityLabel={isDone ? "Tamamlanmadı olarak işaretle" : "Tamamlandı olarak işaretle"}
                          >
                            <Ionicons
                              name={isDone ? "checkmark-circle" : "ellipse-outline"}
                              size={20}
                              color={isDone ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                            />
                          </Pressable>
                        </View>

                        <Text numberOfLines={2} style={[styles.itemTitle, isDone && styles.itemTitleDone]}>
                          {item.title}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {/* 3. BÖLÜM: Gerçekleşen Aktiviteler */}
          {filteredActivities.length > 0 && (
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleWithDot}>
                  <View style={[styles.sectionDot, { backgroundColor: mobileTheme.colors.success }]} />
                  <Text style={styles.sectionTitle}>Aktivite Kayıtları</Text>
                </View>
                <View style={styles.sectionBadge}>
                  <Text style={styles.sectionBadgeText}>{filteredActivities.length} Kayıt</Text>
                </View>
              </View>

              <View style={styles.activityList}>
                {filteredActivities.map(act => (
                  <View key={`${act.module}-${act.id}`} style={styles.activityItemRow}>
                    <View style={styles.activityIconCircle}>
                      <Ionicons name="checkmark" size={14} color={mobileTheme.colors.success} />
                    </View>
                    <View style={styles.activityContentCol}>
                      <Text numberOfLines={1} style={styles.activityTitle}>
                        {act.title}
                      </Text>
                      <Text style={styles.activityMeta}>
                        {formatActivityModule(act.module)} · {formatDuration(act.durationMinutes)}
                        {act.amount ? ` · ${act.amount.value} ${act.amount.unit}` : ""}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Listenin Altında Yeni Plan Ekleme Aksiyonu */}
          {onAddBlock && (
            <Pressable
              onPress={onAddBlock}
              style={({ pressed }) => [styles.bottomAddBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Bu güne yeni plan ekle"
            >
              <Ionicons name="add-circle-outline" size={18} color={mobileTheme.colors.primary} />
              <Text style={styles.bottomAddBtnText}>Bu Güne Yeni Plan Ekle</Text>
            </Pressable>
          )}
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 16,
  },
  headerBlock: {
    gap: 10,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  dateNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 2,
  },
  cardSubtitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    flex: 1,
    marginRight: 8,
  },
  filterRow: {
    paddingTop: 4,
  },
  dayShiftGroup: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.sm,
    padding: 2,
    gap: 2,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  arrowBtn: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
  },
  countBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    gap: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  countBadgeSuccess: {
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.success,
  },
  doneIcon: {
    marginRight: 2,
  },
  countText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  countTextSuccess: {
    color: mobileTheme.colors.success,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 10,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
  emptyAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    marginTop: 6,
  },
  emptyAddBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },
  bottomAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    borderStyle: "dashed",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    marginTop: 4,
  },
  bottomAddBtnText: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  streamContainer: {
    gap: 18,
  },
  sectionContainer: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 2,
  },
  sectionTitleWithDot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sectionTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
  },
  sectionBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  sectionBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  anytimeList: {
    gap: 8,
  },
  anytimeItemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 12,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  anytimeContentCol: {
    flex: 1,
    gap: 4,
  },
  arrowCol: {
    paddingLeft: 4,
  },
  timelineList: {
    gap: 12,
  },
  timelineItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  timelineLeftTrack: {
    width: 48,
    alignItems: "center",
    paddingTop: 2,
  },
  timelineStartText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
    marginBottom: 4,
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  timelineTrackLine: {
    width: 2,
    flex: 1,
    minHeight: 40,
    backgroundColor: mobileTheme.colors.border,
    marginTop: 4,
  },
  timelineBlockCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 12,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  timelineBlockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  durationText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  domainBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surface,
  },
  domainText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
  },
  flexiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surface,
  },
  flexiBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textSecondary,
  },
  targetBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surface,
  },
  targetBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  itemTitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  itemTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  checkCol: {
    justifyContent: "center",
    alignItems: "center",
  },
  activityList: {
    gap: 8,
  },
  activityItemRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  activityIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  activityContentCol: {
    flex: 1,
  },
  activityTitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  activityMeta: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.7,
  },
}));
