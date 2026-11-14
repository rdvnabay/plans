import { router } from "expo-router";
import { Text, View } from "react-native";
import { fromDateKey, type DayPlanData } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function NextWeekStep({ dateKeys, plans }: { dateKeys: readonly string[]; plans: Record<string, DayPlanData> }) {
  const hasPlans = dateKeys.some(key => (plans[key]?.activities.length ?? 0) > 0);

  return (
    <View style={styles.stack}>
      <Text style={styles.title}>Gelecek hafta</Text>
      <Text style={styles.description}>Planlarını gözden geçir, istersen düzenle.</Text>
      {hasPlans ? (
        <View style={styles.days}>
          {dateKeys.map(dateKey => {
            const items = plans[dateKey]?.activities ?? [];
            if (!items.length) return null;
            return (
              <Card key={dateKey}>
                <Text style={styles.day}>
                  {fromDateKey(dateKey).toLocaleDateString("tr-TR", {
                    weekday: "long",
                    day: "numeric",
                    month: "short",
                  })}
                </Text>
                {items.map(item => (
                  <Text key={item.id} style={styles.body}>
                    {item.start ? `${item.start} · ` : ""}
                    {item.title}
                  </Text>
                ))}
              </Card>
            );
          })}
        </View>
      ) : (
        <Card>
          <Text style={styles.body}>Gelecek hafta için plan yok.</Text>
        </Card>
      )}
      <Button
        label="Akışı aç"
        variant="secondary"
        onPress={() => router.push({ pathname: "/(tabs)", params: { dateKey: dateKeys[0] } })}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 12 },
  days: { gap: 8 },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  description: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  day: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep, textTransform: "capitalize" },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
}));
