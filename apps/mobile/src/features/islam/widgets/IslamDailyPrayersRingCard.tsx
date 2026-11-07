import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type PrayerStatus = {
  name: string;
  time: string;
  fardDone: boolean;
};

export function IslamDailyPrayersRingCard() {
  const [prayersList, setPrayersList] = useState<PrayerStatus[]>([
    { name: "Sabah", time: "06:12", fardDone: true },
    { name: "Öğle", time: "12:54", fardDone: true },
    { name: "İkindi", time: "15:42", fardDone: true },
    { name: "Akşam", time: "18:14", fardDone: true },
    { name: "Yatsı", time: "19:38", fardDone: false },
  ]);

  const togglePrayer = (index: number) => {
    setPrayersList(prev => prev.map((item, idx) => (idx === index ? { ...item, fardDone: !item.fardDone } : item)));
  };

  const completedCount = prayersList.filter(p => p.fardDone).length;
  const percent = Math.round((completedCount / 5) * 100);
  const allCompleted = completedCount === 5;

  return (
    <Card style={styles.card}>
      {/* Üst Bilgi */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="sparkles" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günün 5 Vakti</Text>
            <Text style={styles.cardSubtitle}>Bugünkü farz eda durumu</Text>
          </View>
        </View>

        <View style={[styles.badge, allCompleted ? styles.badgeSuccess : styles.badgeNormal]}>
          <Ionicons
            name={allCompleted ? "checkmark-circle" : "checkmark-circle-outline"}
            size={13}
            color={allCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
          />
          <Text style={[styles.badgeText, allCompleted && styles.badgeTextSuccess]}>{completedCount}/5 Farz</Text>
        </View>
      </View>

      {/* 5 Vakit Dairesel Butonlar */}
      <View style={styles.prayersRow}>
        {prayersList.map((p, idx) => (
          <Pressable
            key={p.name}
            style={[styles.prayerCol, p.fardDone && styles.prayerColDone]}
            onPress={() => togglePrayer(idx)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: p.fardDone }}
            accessibilityLabel={`${p.name} namazı farzını işaretle`}
          >
            <View style={[styles.checkCircle, p.fardDone && styles.checkCircleDone]}>
              <Ionicons
                name={p.fardDone ? "checkmark" : "ellipse-outline"}
                size={16}
                color={p.fardDone ? mobileTheme.colors.onPrimary : mobileTheme.colors.textMuted}
              />
            </View>
            <Text style={[styles.prayerName, p.fardDone && styles.prayerNameDone]}>{p.name}</Text>
            <Text style={styles.prayerTime}>{p.time}</Text>
          </Pressable>
        ))}
      </View>

      {/* İlerleme Çubuğu */}
      <View style={styles.progressContainer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Alt Bilgi */}
      <View style={styles.footerRow}>
        <Ionicons name="heart-outline" size={15} color={mobileTheme.colors.textMuted} />
        <Text style={styles.footerText}>
          {allCompleted
            ? "Günün tüm farz namazları eda edildi. Rabbim kabul eylesin! 🤲"
            : `Günü tamamlamak için son ${5 - completedCount} vakit kaldı.`}
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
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
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  badgeSuccess: {
    backgroundColor: `${mobileTheme.colors.success}1A`,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  badgeTextSuccess: {
    color: mobileTheme.colors.success,
  },
  prayersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  prayerCol: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
    gap: 5,
  },
  prayerColDone: {
    borderColor: `${mobileTheme.colors.primary}4D`,
    backgroundColor: `${mobileTheme.colors.primary}0D`,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  checkCircleDone: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  prayerName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  prayerNameDone: {
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  prayerTime: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  progressContainer: {
    gap: 4,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerText: {
    ...mobileTheme.type.caption,
    flex: 1,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 16,
  },
}));
