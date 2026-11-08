import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type PrayerItem = {
  name: string;
  time: string;
  fardDone: boolean;
};

type IslamPrayerOverviewCardProps = {
  currentPrayer?: string;
  nextPrayer?: string;
  remainingTime?: string;
  passedPercent?: number;
  city?: string;
  nextPrayerTime?: string;
  initialPrayers?: readonly PrayerItem[];
  onPrayerToggle?: (index: number, prayerName: string, newState: boolean) => void;
};

const DEFAULT_PRAYERS: readonly PrayerItem[] = [
  { name: "Sabah", time: "06:12", fardDone: true },
  { name: "Öğle", time: "12:54", fardDone: true },
  { name: "İkindi", time: "15:42", fardDone: true },
  { name: "Akşam", time: "18:14", fardDone: false },
  { name: "Yatsı", time: "19:38", fardDone: false },
];

/**
 * Vakit geri sayımını ve günün 5 vakti farz eda takibini
 * tek bir çatı altında bütünleştiren zarif ve işlevsel namaz özeti widget'ı.
 */
export function IslamPrayerOverviewCard({
  currentPrayer = "İkindi",
  nextPrayer = "Akşam",
  remainingTime = "01:42",
  passedPercent = 65,
  city = "İstanbul",
  nextPrayerTime = "18:14",
  initialPrayers = DEFAULT_PRAYERS,
  onPrayerToggle,
}: IslamPrayerOverviewCardProps) {
  const [prayersList, setPrayersList] = useState<PrayerItem[]>([...initialPrayers]);

  const togglePrayer = (index: number) => {
    setPrayersList(prev =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const newState = !item.fardDone;
        onPrayerToggle?.(index, item.name, newState);
        return { ...item, fardDone: newState };
      })
    );
  };

  const completedCount = prayersList.filter(p => p.fardDone).length;
  const allCompleted = completedCount === 5;
  const progressPercent = Math.round((completedCount / 5) * 100);

  return (
    <Card style={styles.card}>
      {/* 1. KISIM: Vakit Geri Sayımı & Canlı Durum */}
      <View style={styles.sectionCountdown}>
        <View style={styles.headerRow}>
          <View style={styles.titleGroup}>
            <View style={styles.iconBadge}>
              <Ionicons name="sunny-outline" size={18} color={mobileTheme.colors.accent} />
            </View>
            <View>
              <Text style={styles.cardTitle}>{currentPrayer} Vakti</Text>
              <Text style={styles.cardSubtitle}>
                Sonraki: {nextPrayer} • {nextPrayerTime}
              </Text>
            </View>
          </View>

          <View style={styles.countdownPill}>
            <Ionicons name="time-outline" size={13} color={mobileTheme.colors.primary} />
            <Text style={styles.countdownValue}>{remainingTime} kaldı</Text>
          </View>
        </View>

        {/* Vakit Akış Çubuğu */}
        <View style={styles.flowSection}>
          <View style={styles.timelineRow}>
            <Text style={styles.prayerLabel}>{currentPrayer}</Text>
            <View style={styles.midPill}>
              <Text style={styles.midPillText}>%{passedPercent} geçti</Text>
            </View>
            <Text style={styles.prayerLabel}>{nextPrayer}</Text>
          </View>

          <View style={styles.track}>
            <View style={[styles.flowFill, { width: `${passedPercent}%` }]} />
          </View>
        </View>

        {/* Konum & Bilgi */}
        <View style={styles.cityRow}>
          <View style={styles.cityItem}>
            <Ionicons name="location-outline" size={13} color={mobileTheme.colors.textMuted} />
            <Text style={styles.cityText}>
              Konum: <Text style={styles.cityValue}>{city}</Text>
            </Text>
          </View>
          <View style={styles.cityDivider} />
          <View style={styles.cityItem}>
            <Ionicons name="moon-outline" size={13} color={mobileTheme.colors.textMuted} />
            <Text style={styles.cityText}>
              {nextPrayer} Ezânı: <Text style={styles.cityValue}>{nextPrayerTime}</Text>
            </Text>
          </View>
        </View>
      </View>

      {/* Bölüm Ayırıcı Çizgi */}
      <View style={styles.sectionDivider} />

      {/* 2. KISIM: Günün 5 Vakti Eda Takibi */}
      <View style={styles.sectionDailyPrayers}>
        <View style={styles.dailyHeaderRow}>
          <View style={styles.dailyTitleGroup}>
            <Ionicons name="sparkles" size={15} color={mobileTheme.colors.primary} />
            <Text style={styles.dailyTitle}>Günün 5 Vakti</Text>
          </View>

          <View style={[styles.scoreBadge, allCompleted ? styles.badgeSuccess : styles.badgeNormal]}>
            <Ionicons
              name={allCompleted ? "checkmark-circle" : "checkmark-circle-outline"}
              size={13}
              color={allCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary}
            />
            <Text style={[styles.scoreText, allCompleted && styles.scoreTextSuccess]}>{completedCount}/5 Farz Eda</Text>
          </View>
        </View>

        {/* 5 Vakit Dairesel Butonlar */}
        <View style={styles.prayersRow}>
          {prayersList.map((p, idx) => {
            const isCurrent = p.name === currentPrayer;
            return (
              <Pressable
                key={p.name}
                style={[styles.prayerCol, p.fardDone && styles.prayerColDone, isCurrent && styles.prayerColCurrent]}
                onPress={() => togglePrayer(idx)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: p.fardDone }}
                accessibilityLabel={`${p.name} namazı farzını işaretle (vakit: ${p.time})`}
              >
                {isCurrent && (
                  <View style={styles.currentIndicatorBadge}>
                    <Text style={styles.currentIndicatorText}>Şimdi</Text>
                  </View>
                )}
                <View
                  style={[
                    styles.checkCircle,
                    p.fardDone && styles.checkCircleDone,
                    isCurrent && !p.fardDone && styles.checkCircleCurrent,
                  ]}
                >
                  <Ionicons
                    name={p.fardDone ? "checkmark" : isCurrent ? "time" : "ellipse-outline"}
                    size={15}
                    color={
                      p.fardDone
                        ? mobileTheme.colors.onPrimary
                        : isCurrent
                          ? mobileTheme.colors.primary
                          : mobileTheme.colors.textMuted
                    }
                  />
                </View>
                <Text style={[styles.prayerName, p.fardDone && styles.prayerNameDone]}>{p.name}</Text>
                <Text style={styles.prayerTime}>{p.time}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Günlük Eda İlerleme Çubuğu */}
        <View style={styles.dailyTrack}>
          <View style={[styles.dailyFill, { width: `${progressPercent}%` }]} />
        </View>

        {/* Manevi Hatırlatıcı / Alt Mesaj */}
        <View style={styles.footerRow}>
          <Ionicons name="heart-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            {allCompleted
              ? "Günün tüm farz namazları eda edildi. Rabbim kabul eylesin! 🤲"
              : `Günü tamamlamak için son ${5 - completedCount} vakit kaldı.`}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  sectionCountdown: {
    gap: 12,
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
    backgroundColor: `${mobileTheme.colors.accent}18`,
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
  countdownPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.primary}12`,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: `${mobileTheme.colors.primary}26`,
  },
  countdownValue: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  flowSection: {
    gap: 7,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  prayerLabel: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  midPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  midPillText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  track: {
    height: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  flowFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.accent,
  },
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingTop: 2,
  },
  cityItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cityDivider: {
    width: 1,
    height: 10,
    backgroundColor: mobileTheme.colors.border,
  },
  cityText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  cityValue: {
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: mobileTheme.colors.border,
    marginVertical: 2,
    opacity: 0.6,
  },
  sectionDailyPrayers: {
    gap: 12,
  },
  dailyHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dailyTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dailyTitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  badgeSuccess: {
    backgroundColor: `${mobileTheme.colors.success}1A`,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  scoreText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  scoreTextSuccess: {
    color: mobileTheme.colors.success,
  },
  prayersRow: {
    flexDirection: "row",
    gap: 6,
  },
  prayerCol: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 2,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    gap: 5,
    borderWidth: 1,
    borderColor: "transparent",
    position: "relative",
  },
  prayerColCurrent: {
    borderColor: `${mobileTheme.colors.primary}4D`,
    backgroundColor: `${mobileTheme.colors.primary}0D`,
  },
  prayerColDone: {
    backgroundColor: `${mobileTheme.colors.success}0F`,
  },
  currentIndicatorBadge: {
    position: "absolute",
    top: -6,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  currentIndicatorText: {
    fontSize: 8,
    fontWeight: "800",
    color: mobileTheme.colors.onPrimary,
    textTransform: "uppercase",
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
  },
  checkCircleDone: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  checkCircleCurrent: {
    borderColor: mobileTheme.colors.primary,
  },
  prayerName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  prayerNameDone: {
    color: mobileTheme.colors.textSecondary,
  },
  prayerTime: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  dailyTrack: {
    height: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  dailyFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 2,
  },
  footerText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    flex: 1,
  },
}));
