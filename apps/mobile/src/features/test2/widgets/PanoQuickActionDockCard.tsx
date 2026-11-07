import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type ActionItem = {
  id: string;
  name: string;
  shortAction: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const DOCK_ACTIONS: ActionItem[] = [
  { id: "islam", name: "İslami", shortAction: "+1 Namaz", icon: "moon-outline" },
  { id: "exam", name: "Sınav", shortAction: "+25 Soru", icon: "school-outline" },
  { id: "book", name: "Kitap", shortAction: "+20 Sayfa", icon: "book-outline" },
  { id: "lang", name: "Dil", shortAction: "+10 Kelime", icon: "chatbubble-ellipses-outline" },
  { id: "sports", name: "Spor", shortAction: "+30 Dk Koşu", icon: "fitness-outline" },
  { id: "budget", name: "Bütçe", shortAction: "Hızlı Gider", icon: "wallet-outline" },
];

/**
 * Hızlı Eylem Rıhtımı (Quick Action Dock):
 * 6 yaşam alanına sıfır gezinmeyle doğrudan mikro kayıt yapma dock barı.
 */
export function PanoQuickActionDockCard() {
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAction = (item: ActionItem) => {
    setFeedback(`“${item.shortAction}” başarıyla işlendi!`);
    setTimeout(() => setFeedback(null), 2500);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Geri Bildirim */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="apps-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hızlı Eylem Rıhtımı</Text>
            <Text style={styles.cardSubtitle}>Doğrudan tek dokunuş mikro kayıtlar</Text>
          </View>
        </View>

        {feedback && (
          <View style={styles.feedbackBadge}>
            <Ionicons name="checkmark-circle" size={12} color={mobileTheme.colors.success} />
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        )}
      </View>

      {/* 6'lı Eylem Izgarası (2 satır x 3 sütun) */}
      <View style={styles.grid}>
        {DOCK_ACTIONS.map(action => (
          <Pressable
            key={action.id}
            accessibilityRole="button"
            accessibilityLabel={`${action.name}: ${action.shortAction}`}
            onPress={() => handleAction(action)}
            style={styles.actionBtn}
          >
            <View style={styles.iconCircle}>
              <Ionicons name={action.icon} size={16} color={mobileTheme.colors.primary} />
            </View>
            <Text style={styles.actionName}>{action.name}</Text>
            <Text style={styles.actionShort}>{action.shortAction}</Text>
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
  feedbackBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  feedbackText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.success,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    minWidth: "30%",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 48,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  actionName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  actionShort: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
}));
