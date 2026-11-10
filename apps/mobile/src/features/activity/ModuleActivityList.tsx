import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration, formatTimeOfDay, type DayActivity, type DayActivitySummary } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { DeleteConfirmRow } from "@/components/ui/DeleteConfirmRow";
import { canDeleteActivity } from "@/features/activity/activityRecords";
import { metaFor, type ModuleMeta } from "@/features/activity/ActivityRow";
import { mobileTheme, themedStyles } from "@/theme";

type Group = { key: string; title: string; items: DayActivity[]; minutes: number };

/** Kayıtları başlığa göre (spor branşı) ilk görülme sırasıyla gruplar; kayıtlar saat sırasında kalır. */
function groupByTitle(items: readonly DayActivity[]): Group[] {
  const groups = new Map<string, Group>();
  for (const item of items) {
    const key = item.refId ?? item.title;
    const group = groups.get(key) ?? { key, title: item.title, items: [], minutes: 0 };
    group.items.push(item);
    group.minutes += Math.max(0, Math.round(item.durationMinutes));
    groups.set(key, group);
  }
  return [...groups.values()];
}

function describeTotals(count: number, minutes: number): string {
  return [`${count} kayıt`, minutes > 0 ? formatDuration(minutes) : ""].filter(Boolean).join(" · ");
}

interface ModuleActivityItemProps {
  item: DayActivity;
  meta: ModuleMeta;
  subTitle?: string;
  onPress?: (item: DayActivity) => void;
  onDelete?: (item: DayActivity) => void;
}

function ModuleActivityItem({ item, meta, subTitle, onPress, onDelete }: ModuleActivityItemProps) {
  const [confirming, setConfirming] = useState(false);
  const deletable = onDelete !== undefined && canDeleteActivity(item);
  const time = formatTimeOfDay(item.occurredAt);

  if (confirming && deletable) {
    return (
      <View style={styles.itemWrapper}>
        <View style={styles.timeAxisCol}>
          <Text style={styles.timeLabel}>{time}</Text>
          <View style={styles.verticalLine} />
        </View>
        <View style={styles.blockCard}>
          <DeleteConfirmRow
            title={item.title}
            label={`${item.title} kaydını sil`}
            onCancel={() => setConfirming(false)}
            onConfirm={() => onDelete(item)}
          />
        </View>
      </View>
    );
  }

  const durationText = item.durationMinutes > 0 ? formatDuration(item.durationMinutes) : null;
  const areaLabel = subTitle ?? meta.name;
  const label = `${time} ${item.title}, ${areaLabel}${item.detail ? `, ${item.detail}` : ""}`;

  return (
    <View style={styles.itemWrapper}>
      {/* Sol Zaman ve Çizgi */}
      <View style={styles.timeAxisCol}>
        <Text style={styles.timeLabel}>{time}</Text>
        <View style={styles.verticalLine} />
      </View>

      {/* Sağ Blok Kartı */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Kaydın ayrıntılarını açar"
        onPress={() => onPress?.(item)}
        style={({ pressed }) => [styles.blockCard, pressed && Boolean(onPress) && styles.pressed]}
      >
        <View style={styles.blockHeader}>
          <View style={[styles.areaBadge, { backgroundColor: meta.tint }]}>
            <Ionicons name={meta.icon} size={11} color={meta.color} />
            <Text style={[styles.areaBadgeText, { color: meta.color }]}>{areaLabel}</Text>
          </View>

          <View style={styles.headerRight}>
            {durationText ? (
              <View style={styles.durationBadge}>
                <Ionicons name="time-outline" size={11} color={mobileTheme.colors.textMuted} />
                <Text style={styles.durationText}>{durationText}</Text>
              </View>
            ) : null}

            {deletable ? (
              <Pressable
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`${item.title} kaydını sil`}
                onPress={() => setConfirming(true)}
                style={styles.deleteBtn}
              >
                <Ionicons name="trash-outline" size={14} color={mobileTheme.colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.blockBody}>
          <View style={styles.bodyContent}>
            <Text numberOfLines={2} style={styles.blockTitle}>
              {item.title}
            </Text>
            {item.detail ? (
              <Text numberOfLines={1} style={styles.blockDetail}>
                {item.detail}
              </Text>
            ) : null}
          </View>

          <View style={styles.statusWrap}>
            <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.success} />
          </View>
        </View>
      </Pressable>
    </View>
  );
}

export interface ModuleActivityListProps {
  summary: DayActivitySummary;
  onPress?: (item: DayActivity) => void;
  onDelete?: (item: DayActivity) => void;
  onOpenModules?: () => void;
}

/**
 * Alanlara göre görünüm: Saatlik çizelge kart tasarımına uyarlanmış tek ana kart yapısı.
 * Her alan başlık satırıyla ayrılır, kayıtlar modern blok kartı hiyerarşisinde gösterilir.
 */
export function ModuleActivityList({ summary, onPress, onDelete, onOpenModules }: ModuleActivityListProps) {
  const rowHandlers = { ...(onPress ? { onPress } : {}), ...(onDelete ? { onDelete } : {}) };

  const totalTimeText = summary.totalMinutes > 0 ? ` · ${formatDuration(summary.totalMinutes)}` : "";
  const badgeText =
    summary.items.length === 0
      ? "Kayıt Yok"
      : `${summary.byModule.length} Alan · ${summary.items.length} Kayıt${totalTimeText}`;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık Satırı */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="apps" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Alanlara Göre Dağılım</Text>
            <Text style={styles.cardSubtitle}>Bugün tamamlanan alan aktiviteleri</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeText}</Text>
        </View>
      </View>

      {/* İçerik veya Boş Durum */}
      {summary.items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="apps-outline" size={26} color={mobileTheme.colors.textMuted} />
          <Text style={styles.emptyText}>Bugün henüz tamamlanan bir alan aktivitesi yok.</Text>
          {onOpenModules ? (
            <Pressable
              style={styles.emptyActionBtn}
              onPress={onOpenModules}
              accessibilityRole="button"
              accessibilityLabel="Alanları aç"
            >
              <Ionicons name="apps" size={15} color={mobileTheme.colors.primary} />
              <Text style={styles.emptyActionBtnText}>Alanları Aç</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <View style={styles.sectionsContainer}>
          {summary.byModule.map(total => {
            const meta = metaFor(total.module);
            const items = summary.items.filter(item => item.module === total.module);

            return (
              <View key={total.module} style={styles.moduleSection}>
                <View style={styles.moduleHeaderRow}>
                  <View style={[styles.moduleIconBadge, { backgroundColor: meta.tint }]}>
                    <Ionicons name={meta.icon} size={14} color={meta.color} />
                  </View>
                  <Text style={styles.moduleName} accessibilityRole="header">
                    {meta.name}
                  </Text>
                  <View style={styles.moduleBadge}>
                    <Text style={styles.moduleBadgeText}>{describeTotals(total.count, total.minutes)}</Text>
                  </View>
                </View>

                {total.module === "sports" ? (
                  <View style={styles.sportsGroupsContainer}>
                    {groupByTitle(items).map(group => (
                      <View key={group.key} style={styles.sportsSubGroup}>
                        <View style={styles.sportsSubHeader}>
                          <Text style={styles.sportsGroupTitle}>{group.title}</Text>
                          <Text style={styles.sportsGroupTotals}>
                            {describeTotals(group.items.length, group.minutes)}
                          </Text>
                        </View>
                        <View style={styles.itemsList}>
                          {group.items.map(item => (
                            <ModuleActivityItem
                              key={item.id}
                              item={item}
                              meta={meta}
                              subTitle={group.title}
                              {...rowHandlers}
                            />
                          ))}
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View style={styles.itemsList}>
                    {items.map(item => (
                      <ModuleActivityItem key={item.id} item={item} meta={meta} {...rowHandlers} />
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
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
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 10,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  emptyActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  emptyActionBtnText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  sectionsContainer: {
    gap: 16,
  },
  moduleSection: {
    gap: 8,
  },
  moduleHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 4,
  },
  moduleIconBadge: {
    width: 24,
    height: 24,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleName: {
    flex: 1,
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
  },
  moduleBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  moduleBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  sportsGroupsContainer: {
    gap: 10,
  },
  sportsSubGroup: {
    gap: 6,
  },
  sportsSubHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 4,
  },
  sportsGroupTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  sportsGroupTotals: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  itemsList: {
    gap: 6,
  },
  itemWrapper: {
    flexDirection: "row",
    gap: 10,
  },
  timeAxisCol: {
    width: 44,
    alignItems: "center",
  },
  timeLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: mobileTheme.colors.border,
    marginVertical: 4,
  },
  blockCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 48,
    marginBottom: 4,
  },
  blockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  areaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  areaBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  durationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  durationText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  deleteBtn: {
    padding: 2,
    marginLeft: 2,
  },
  blockBody: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  bodyContent: {
    flex: 1,
    gap: 2,
  },
  blockTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
  },
  blockDetail: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  statusWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 4,
  },
  pressed: {
    opacity: 0.75,
  },
}));
