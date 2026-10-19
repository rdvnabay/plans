import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { formatDuration, type DayActivity, type DayActivitySummary } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { ActivityRow, metaFor } from "@/features/activity/ActivityRow";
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

/**
 * Alanlara göre görünüm: her alan ayrı kartta, o gün yapılan kayıtlarıyla. Sporda kayıtlar branşa göre
 * (Koşu, Yüzme…) alt başlıklar altında toplanır.
 */
export function ModuleActivityList({
  summary,
  onPress,
  onDelete,
}: {
  summary: DayActivitySummary;
  onPress?: (item: DayActivity) => void;
  onDelete?: (item: DayActivity) => void;
}) {
  const rowHandlers = { ...(onPress ? { onPress } : {}), ...(onDelete ? { onDelete } : {}) };
  return (
    <>
      {summary.byModule.map(total => {
        const meta = metaFor(total.module);
        const items = summary.items.filter(item => item.module === total.module);
        return (
          <Card key={total.module}>
            <View style={styles.header}>
              <View style={[styles.icon, { backgroundColor: meta.tint }]}>
                <Ionicons name={meta.icon} size={18} color={meta.color} />
              </View>
              <Text accessibilityRole="header" style={styles.title}>
                {meta.name}
              </Text>
              <Text style={styles.totals}>{describeTotals(total.count, total.minutes)}</Text>
            </View>
            {total.module === "sports"
              ? groupByTitle(items).map(group => (
                  <View key={group.key} style={styles.group}>
                    <View style={styles.groupHeader}>
                      <Text accessibilityRole="header" style={styles.groupTitle}>
                        {group.title}
                      </Text>
                      <Text style={styles.totals}>{describeTotals(group.items.length, group.minutes)}</Text>
                    </View>
                    {group.items.map(item => (
                      <ActivityRow key={item.id} item={item} {...rowHandlers} />
                    ))}
                  </View>
                ))
              : items.map(item => <ActivityRow key={item.id} item={item} {...rowHandlers} />)}
          </Card>
        );
      })}
    </>
  );
}

const styles = themedStyles(() => ({
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  icon: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: mobileTheme.radius.md },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  totals: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  group: { gap: 2 },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  groupTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.textSecondary },
}));
