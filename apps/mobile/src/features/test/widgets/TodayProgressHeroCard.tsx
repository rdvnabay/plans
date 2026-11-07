import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type ProgressHeroProps = {
  initialCompleted?: number;
  totalPlans?: number;
  focusedMinutes?: number;
};

/**
 * Günlük İlerleme & Momentum Hero Kartı:
 * Günün genel tamamlama yüzdesi, odak süresi ve ritüel durumu.
 */
export function TodayProgressHeroCard({
  initialCompleted = 5,
  totalPlans = 8,
  focusedMinutes = 160,
}: ProgressHeroProps) {
  const [completed, setCompleted] = useState(initialCompleted);
  const percent = Math.min(Math.round((completed / totalPlans) * 100), 100);
  const remaining = Math.max(0, totalPlans - completed);

  const hours = Math.floor(focusedMinutes / 60);
  const mins = focusedMinutes % 60;
  const timeFormatted = hours > 0 ? `${hours} sa ${mins} dk` : `${mins} dk`;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Momentum Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="sunny" size={20} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günün İlerlemesi</Text>
            <Text style={styles.cardSubtitle}>Hedeflerine adım adım yaklaşıyorsun</Text>
          </View>
        </View>

        <View style={styles.streakBadge}>
          <Ionicons name="flame" size={13} color={mobileTheme.colors.accent} />
          <Text style={styles.streakText}>12 Günlük Seri</Text>
        </View>
      </View>

      {/* Büyük İlerleme Rakamı & Çubuk */}
      <View style={styles.progressSection}>
        <View style={styles.percentRow}>
          <Text style={styles.percentNumber}>%{percent}</Text>
          <View style={styles.percentTextCol}>
            <Text style={styles.percentLabel}>GÜNLÜK TAMAMLANMA</Text>
            <Text style={styles.remainingText}>
              {remaining > 0 ? `${remaining} görev daha kaldı` : "Tüm planlar tamamlandı! 🎉"}
            </Text>
          </View>
        </View>

        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* 3'lü İlerleme Dağılımı */}
      <View style={styles.statsRow}>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Tamamlanan</Text>
          <Text style={styles.statValue}>
            {completed}/{totalPlans} Blok
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Odak Süresi</Text>
          <Text style={styles.statValue}>{timeFormatted}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Ekstra Kayıt</Text>
          <Text style={[styles.statValue, { color: mobileTheme.colors.accent }]}>+3 Kayıt</Text>
        </View>
      </View>

      {/* Hızlı Buton */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Görev tamamla ve ilerlemeyi artır"
        onPress={() => setCompleted(prev => Math.min(prev + 1, totalPlans))}
        style={styles.actionBtn}
      >
        <Ionicons name="checkmark-done-circle-outline" size={18} color={mobileTheme.colors.primary} />
        <Text style={styles.actionBtnText}>
          Hızlı Görev Tamamla ({completed}/{totalPlans})
        </Text>
      </Pressable>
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
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  streakText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.onAccent,
  },
  progressSection: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  percentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  percentNumber: {
    ...mobileTheme.type.display,
    fontSize: 36,
    lineHeight: 40,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  percentTextCol: {
    flex: 1,
    gap: 2,
  },
  percentLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  remainingText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  track: {
    height: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: 4,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  statCol: {
    alignItems: "center",
    gap: 2,
    flex: 1,
  },
  statLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  statValue: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: mobileTheme.colors.border,
  },
  actionBtn: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.primary,
  },
}));
