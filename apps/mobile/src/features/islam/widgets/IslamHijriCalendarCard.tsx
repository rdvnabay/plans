import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type IslamHijriCalendarCardProps = {
  hijriDate?: string;
  gregorianDate?: string;
  upcomingEvent?: {
    name: string;
    daysLeft: number;
    description: string;
  };
};

/**
 * Hicri takvim, günün fazileti ve yaklaşan mübarek günler kartı.
 */
export function IslamHijriCalendarCard({
  hijriDate = "14 Cumâdelûlâ 1448",
  gregorianDate = "7 Kasım 2026, Cumartesi",
  upcomingEvent = {
    name: "Üç Ayların Başlangıcı (Recep)",
    daysLeft: 42,
    description: "Bereket ve arınma mevsimi yaklaşıyor",
  },
}: IslamHijriCalendarCardProps) {
  return (
    <Card style={styles.card}>
      {/* Üst Kısım: Hicri & Miladi Tarih */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="moon-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.hijriDateText}>{hijriDate}</Text>
            <Text style={styles.gregorianDateText}>{gregorianDate}</Text>
          </View>
        </View>

        <View style={styles.phaseBadge}>
          <Ionicons name="ellipse" size={12} color={mobileTheme.colors.accent} />
          <Text style={styles.phaseText}>Dolunay (Bedr)</Text>
        </View>
      </View>

      {/* Faziletli Gün / Sünnet Orucu Hatırlatıcısı */}
      <View style={styles.sunnahBanner}>
        <View style={styles.bannerIconBox}>
          <Ionicons name="water-outline" size={16} color={mobileTheme.colors.primary} />
        </View>
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTitle}>Eyyâm-ı Bîyz Sünnet Orucu</Text>
          <Text style={styles.bannerSubtitle}>
            Hicri 13, 14 ve 15. günler nâfile oruç tutulması sünnettir (Bugün 2. gün).
          </Text>
        </View>
      </View>

      {/* Yaklaşan Kandil / Özel Vakitler */}
      <View style={styles.eventRow}>
        <View style={styles.eventLeft}>
          <Text style={styles.eventLabel}>YAKLAŞAN DÖNEM</Text>
          <Text style={styles.eventName}>{upcomingEvent.name}</Text>
          <Text style={styles.eventDesc}>{upcomingEvent.description}</Text>
        </View>

        <View style={styles.daysLeftPill}>
          <Text style={styles.daysLeftCount}>{upcomingEvent.daysLeft}</Text>
          <Text style={styles.daysLeftUnit}>GÜN</Text>
        </View>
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
  hijriDateText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  gregorianDateText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  phaseBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  phaseText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  sunnahBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  bannerIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerContent: {
    flex: 1,
    gap: 2,
  },
  bannerTitle: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  bannerSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    lineHeight: 16,
    color: mobileTheme.colors.textMuted,
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  eventLeft: {
    flex: 1,
    gap: 2,
    paddingRight: 10,
  },
  eventLabel: {
    ...mobileTheme.type.label,
    fontSize: 12,
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  eventName: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  eventDesc: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  daysLeftPill: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  daysLeftCount: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.primary,
    lineHeight: 20,
    fontVariant: ["tabular-nums"],
  },
  daysLeftUnit: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
}));
