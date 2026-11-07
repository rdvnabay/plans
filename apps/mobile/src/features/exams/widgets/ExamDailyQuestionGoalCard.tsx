import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DailyQuestionProps = {
  initialCount?: number;
  targetCount?: number;
};

/**
 * Günlük çözülen soru hedefi, ilerleme çubuğu ve tek tıkla soru ekleme kartı.
 */
export function ExamDailyQuestionGoalCard({ initialCount = 120, targetCount = 160 }: DailyQuestionProps) {
  const [count, setCount] = useState(initialCount);
  const percent = Math.min(Math.round((count / targetCount) * 100), 100);
  const isDone = count >= targetCount;
  const remaining = Math.max(0, targetCount - count);

  const addQuestions = (qty: number) => {
    setCount(prev => prev + qty);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="checkbox-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günlük Soru Hedefi</Text>
            <Text style={styles.cardSubtitle}>Düzenli soru çözme disiplini</Text>
          </View>
        </View>

        <View style={[styles.badge, isDone ? styles.badgeSuccess : styles.badgeNormal]}>
          <Text style={[styles.badgeText, isDone && styles.badgeTextSuccess]}>
            {isDone ? "Hedef Bitti 🎉" : `${remaining} soru kaldı`}
          </Text>
        </View>
      </View>

      {/* Rakam ve Hızlı Ekle Butonları */}
      <View style={styles.contentRow}>
        <View style={styles.numberGroup}>
          <Text style={styles.currentNumber}>{count}</Text>
          <Text style={styles.targetNumber}>/ {targetCount} soru</Text>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            accessibilityLabel="10 soru ekle"
            accessibilityRole="button"
            style={({ pressed }) => [styles.quickBtn, pressed && styles.btnPressed]}
            onPress={() => addQuestions(10)}
          >
            <Ionicons name="add" size={12} color={mobileTheme.colors.text} />
            <Text style={styles.quickBtnText}>+10</Text>
          </Pressable>

          <Pressable
            accessibilityLabel="25 soru ekle"
            accessibilityRole="button"
            style={({ pressed }) => [styles.quickBtnPrimary, pressed && styles.btnPressed]}
            onPress={() => addQuestions(25)}
          >
            <Ionicons name="add" size={12} color={mobileTheme.colors.surface} />
            <Text style={styles.quickBtnPrimaryText}>+25</Text>
          </Pressable>
        </View>
      </View>

      {/* İlerleme Çubuğu */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }, isDone && styles.fillDone]} />
      </View>

      {/* Alt Branş Dağılımı */}
      <View style={styles.footerRow}>
        <Text style={styles.footerItem}>Mat: 50</Text>
        <View style={styles.divider} />
        <Text style={styles.footerItem}>Türkçe: 35</Text>
        <View style={styles.divider} />
        <Text style={styles.footerItem}>Fizik: 20</Text>
        <View style={styles.divider} />
        <Text style={styles.footerItem}>Kimya: 15</Text>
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
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  badgeSuccess: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeText: {
    ...mobileTheme.type.label,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  badgeTextSuccess: {
    color: mobileTheme.colors.success,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  numberGroup: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  currentNumber: {
    ...mobileTheme.type.heading,
    fontSize: 28,
    lineHeight: 32,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  targetNumber: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  actionsRow: {
    flexDirection: "row",
    gap: 6,
  },
  quickBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
  },
  quickBtnPrimary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
  },
  btnPressed: {
    opacity: 0.75,
  },
  quickBtnText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.text,
  },
  quickBtnPrimaryText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.surface,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  fillDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));
