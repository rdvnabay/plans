import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type HabitItem = {
  id: string;
  title: string;
  streak: number;
  isDone: boolean;
  category: string;
};

const INITIAL_HABITS: HabitItem[] = [
  { id: "h1", title: "Sabah 10 dk meditasyon ve esneme", streak: 14, isDone: true, category: "Zihin" },
  { id: "h2", title: "En az 30 dk kitap okuma", streak: 8, isDone: true, category: "Kişisel" },
  { id: "h3", title: "Günde 2.5L su içme hedefi", streak: 22, isDone: false, category: "Sağlık" },
  { id: "h4", title: "Ekran süresini 3 saatle sınırla", streak: 5, isDone: false, category: "Odak" },
  { id: "h5", title: "Akşam günü kapatma muhasebesi", streak: 11, isDone: false, category: "Disiplin" },
];

/**
 * Günlük Mikro Alışkanlıklar & Seri (Habit Streak):
 * Rutin alışkanlıklar listesi, streak takip sayaçları ve anında tamamlama.
 */
export function TodayHabitStreakCard() {
  const [habits, setHabits] = useState<HabitItem[]>(INITIAL_HABITS);

  const toggleHabit = (id: string) => {
    setHabits(prev => prev.map(item => (item.id === id ? { ...item, isDone: !item.isDone } : item)));
  };

  const doneCount = habits.filter(h => h.isDone).length;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Tamamlanma Durumu */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="checkbox-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günlük Alışkanlıklar</Text>
            <Text style={styles.cardSubtitle}>Küçük adımlar, büyük dönüşümler</Text>
          </View>
        </View>

        <View style={styles.doneBadge}>
          <Text style={styles.doneBadgeText}>
            {doneCount}/{habits.length} Bitti
          </Text>
        </View>
      </View>

      {/* Alışkanlıklar Listesi */}
      <View style={styles.list}>
        {habits.map(item => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}, ${item.streak} günlük seri, ${item.isDone ? "tamamlandı" : "yapılmadı"}`}
            onPress={() => toggleHabit(item.id)}
            style={[styles.habitRow, item.isDone && styles.habitRowDone]}
          >
            <View style={styles.checkCol}>
              <Ionicons
                name={item.isDone ? "checkmark-circle" : "ellipse-outline"}
                size={22}
                color={item.isDone ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
              />
            </View>

            <View style={styles.titleCol}>
              <Text style={[styles.habitTitle, item.isDone && styles.habitTitleDone]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>

            <View style={styles.streakCol}>
              <Ionicons name="flame" size={12} color={mobileTheme.colors.accent} />
              <Text style={styles.streakNum}>{item.streak}g</Text>
            </View>
          </Pressable>
        ))}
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
  doneBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  doneBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  list: {
    gap: 8,
  },
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 48,
  },
  habitRowDone: {
    opacity: 0.65,
    backgroundColor: mobileTheme.colors.surface,
  },
  checkCol: {
    alignItems: "center",
    justifyContent: "center",
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  habitTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  habitTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  categoryText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  streakCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: mobileTheme.colors.accentSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  streakNum: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.onAccent,
  },
}));
