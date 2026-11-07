import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type PriorityTask = {
  id: string;
  title: string;
  domain: string;
  impact: "high" | "medium";
  isDone: boolean;
};

const INITIAL_TASKS: PriorityTask[] = [
  { id: "p1", title: "Son TYT Matematik denemesinin yanlış analizi", domain: "Sınav", impact: "high", isDone: false },
  {
    id: "p2",
    title: "Haftalık bütçe kategorilerini dengele ve faturaları öde",
    domain: "Bütçe",
    impact: "high",
    isDone: true,
  },
  {
    id: "p3",
    title: "C1 seviyesi için 20 sayfa İngilizce makale incelemesi",
    domain: "Dil",
    impact: "medium",
    isDone: false,
  },
];

/**
 * Günün 3 Stratejik Önceliği (Smart Priorities):
 * Yüksek etki / yüksek getiri matrisine göre belirlenen 3 odak görevi.
 */
export function PanoSmartPrioritiesCard() {
  const [tasks, setTasks] = useState<PriorityTask[]>(INITIAL_TASKS);

  const toggleDone = (id: string) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, isDone: !t.isDone } : t)));
  };

  const doneCount = tasks.filter(t => t.isDone).length;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="star-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günün 3 Önceliği</Text>
            <Text style={styles.cardSubtitle}>En yüksek getiriye sahip kritik hedefler</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{doneCount}/3 Bitti</Text>
        </View>
      </View>

      {/* Öncelik Listesi */}
      <View style={styles.taskList}>
        {tasks.map((task, idx) => (
          <Pressable
            key={task.id}
            accessibilityRole="button"
            accessibilityLabel={`${task.title}, ${task.isDone ? "tamamlandı" : "yapılmadı"}`}
            onPress={() => toggleDone(task.id)}
            style={[styles.taskRow, task.isDone && styles.taskRowDone]}
          >
            <View style={styles.checkCol}>
              <Ionicons
                name={task.isDone ? "checkmark-circle" : "ellipse-outline"}
                size={22}
                color={task.isDone ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
              />
            </View>

            <View style={styles.infoCol}>
              <View style={styles.tagRow}>
                <View style={styles.numTag}>
                  <Text style={styles.numTagText}>#{idx + 1}</Text>
                </View>
                <View style={styles.domainTag}>
                  <Text style={styles.domainTagText}>{task.domain}</Text>
                </View>
                {task.impact === "high" && (
                  <View style={styles.impactTag}>
                    <Text style={styles.impactTagText}>Kritik</Text>
                  </View>
                )}
              </View>

              <Text style={[styles.taskTitle, task.isDone && styles.taskTitleDone]} numberOfLines={2}>
                {task.title}
              </Text>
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
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  taskList: {
    gap: 8,
  },
  taskRow: {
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
  taskRowDone: {
    opacity: 0.65,
    backgroundColor: mobileTheme.colors.surface,
  },
  checkCol: {
    alignItems: "center",
    justifyContent: "center",
  },
  infoCol: {
    flex: 1,
    gap: 4,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  numTag: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.sm,
  },
  numTagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  domainTag: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.sm,
  },
  domainTagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textSecondary,
  },
  impactTag: {
    backgroundColor: mobileTheme.colors.accentSoft,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.sm,
  },
  impactTagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.onAccent,
  },
  taskTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  taskTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
}));
