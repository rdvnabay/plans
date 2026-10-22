import type { GoalDto } from "@personalhub/api-client";
import { Text, View } from "react-native";
import { formatDuration } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useWeeklyGoals } from "./api";
import { mobileTheme, themedStyles } from "@/theme";

export function GoalsStep() {
  const goals = useWeeklyGoals();

  return (
    <View style={styles.stack}>
      <Text style={styles.title}>Hedefler</Text>
      <Text style={styles.description}>İlerlemeni gözden geçir.</Text>
      {goals.isPending ? <Text style={styles.muted}>Hedeflerin yükleniyor…</Text> : null}
      {goals.isError ? (
        <Card>
          <Text style={styles.body}>Hedefler yüklenemedi. Bağlantını kontrol edip yeniden dene.</Text>
          <Button label="Yeniden dene" variant="secondary" onPress={() => void goals.refetch()} />
        </Card>
      ) : goals.data?.length ? (
        goals.data.map(goal => <GoalCard key={goal.id} goal={goal} />)
      ) : goals.isSuccess ? (
        <Card>
          <Text style={styles.body}>Henüz hedefin yok. İstersen hedeflerini daha sonra ekleyebilirsin.</Text>
        </Card>
      ) : null}
    </View>
  );
}

function GoalCard({ goal }: { goal: GoalDto }) {
  const percent = Math.max(0, Math.min(100, goal.progressPercent));
  return (
    <Card>
      <Text style={styles.goalTitle}>{goal.title}</Text>
      <Text style={styles.muted}>
        {goal.moduleName} · {goal.periodType === "weekly" ? "Haftalık" : "Aylık"}
      </Text>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`${goal.title} ilerlemesi`}
        accessibilityValue={{ min: 0, max: 100, now: percent }}
        style={styles.track}
      >
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
      <Text style={styles.body}>
        {formatDuration(goal.currentMinutes)} / {formatDuration(goal.targetMinutes)} · %
        {Math.round(goal.progressPercent)}
      </Text>
    </Card>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 12 },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  description: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
  goalTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  muted: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted },
  track: {
    height: 8,
    borderRadius: mobileTheme.radius.full,
    overflow: "hidden",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  fill: { height: "100%", backgroundColor: mobileTheme.colors.primary },
}));
