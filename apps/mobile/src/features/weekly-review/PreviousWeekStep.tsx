import { Text, View } from "react-native";
import { formatDuration, type DayPlanData } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useWeeklyActivitySummary } from "./api";
import { mobileTheme, themedStyles } from "@/theme";

export function PreviousWeekStep({
  dateKeys,
  plans,
}: {
  dateKeys: readonly string[];
  plans: Record<string, DayPlanData>;
}) {
  const activity = useWeeklyActivitySummary(dateKeys);
  const allPlans = dateKeys.flatMap(key => plans[key]?.activities ?? []);
  const completedPlans = allPlans.filter(plan => plan.done).length;

  return (
    <View style={styles.stack}>
      <Text style={styles.title}>Geçen hafta</Text>
      <Text style={styles.description}>Neler yaptığını kısaca gözden geçir.</Text>
      {activity.isPending ? <Text style={styles.muted}>Geçen haftanın kayıtları yükleniyor…</Text> : null}
      {activity.isError ? (
        <Card>
          <Text style={styles.body}>Etkinlik özeti yüklenemedi. Bağlantını kontrol edip yeniden dene.</Text>
          <Button label="Yeniden dene" variant="secondary" onPress={() => void activity.refetch()} />
        </Card>
      ) : activity.data ? (
        <Card>
          <View style={styles.stats}>
            <Metric value={activity.data.sessions.toString()} label="kayıt" />
            <Metric value={activity.data.minutes ? formatDuration(activity.data.minutes) : "—"} label="süre" />
            <Metric value={`${completedPlans}/${allPlans.length}`} label="tamamlanan plan" />
          </View>
          {!activity.data.sessions && !allPlans.length ? (
            <Text style={styles.muted}>Geçen hafta için kayıt yok.</Text>
          ) : null}
        </Card>
      ) : null}
    </View>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 12 },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  description: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
  muted: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted },
  stats: { flexDirection: "row", gap: 8 },
  metric: { flex: 1, gap: 4, alignItems: "center", minHeight: 56, justifyContent: "center" },
  value: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));
