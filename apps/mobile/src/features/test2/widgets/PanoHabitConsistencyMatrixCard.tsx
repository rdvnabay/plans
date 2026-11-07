import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type HabitTrack = {
  id: string;
  name: string;
  domain: string;
  completedDays: number;
  totalDays: number;
};

const HABITS_DATA: HabitTrack[] = [
  { id: "h1", name: "Sabah Rutini & Esneme", domain: "Spor", completedDays: 6, totalDays: 7 },
  { id: "h2", name: "Günlük Soru Disiplini", domain: "Sınav", completedDays: 7, totalDays: 7 },
  { id: "h3", name: "Günde 30 Dk Kitap", domain: "Kitap", completedDays: 5, totalDays: 7 },
  { id: "h4", name: "Harcamaları Kaydetme", domain: "Bütçe", completedDays: 4, totalDays: 7 },
];

/**
 * Alışkanlık Tutarlılık Matrisi (Habit Consistency):
 * Farklı alanlara yayılmış temel alışkanlıkların haftalık tutarlılık skoru.
 */
export function PanoHabitConsistencyMatrixCard() {
  const totalCompleted = HABITS_DATA.reduce((acc, h) => acc + h.completedDays, 0);
  const totalPossible = HABITS_DATA.length * 7;
  const overallRate = Math.round((totalCompleted / totalPossible) * 100);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Tutarlılık Skoru */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="repeat-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Alışkanlık Tutarlılığı</Text>
            <Text style={styles.cardSubtitle}>Haftalık disiplin ve istikrar</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>%{overallRate} İstikrar</Text>
        </View>
      </View>

      {/* Alışkanlıklar */}
      <View style={styles.list}>
        {HABITS_DATA.map(item => {
          const rate = Math.round((item.completedDays / item.totalDays) * 100);
          const isPerfect = item.completedDays === item.totalDays;

          return (
            <View key={item.id} style={styles.habitRow}>
              <View style={styles.habitLeft}>
                <View style={styles.domainTag}>
                  <Text style={styles.domainTagText}>{item.domain}</Text>
                </View>
                <Text style={styles.habitName} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>

              <View style={styles.habitMiddle}>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${rate}%`,
                        backgroundColor: isPerfect ? mobileTheme.colors.success : mobileTheme.colors.primary,
                      },
                    ]}
                  />
                </View>
              </View>

              <View style={styles.habitRight}>
                <Text style={styles.daysText}>
                  {item.completedDays}/{item.totalDays} gün
                </Text>
              </View>
            </View>
          );
        })}
      </View>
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
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  list: {
    gap: 10,
  },
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  habitLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: 140,
  },
  domainTag: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  domainTagText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  habitName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    flex: 1,
  },
  habitMiddle: {
    flex: 1,
  },
  track: {
    height: 6,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
  },
  habitRight: {
    alignItems: "flex-end",
    width: 50,
  },
  daysText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
}));
