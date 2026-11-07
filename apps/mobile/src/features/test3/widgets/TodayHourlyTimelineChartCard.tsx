import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type HourlyBlock = {
  id: string;
  timeRange: string;
  title: string;
  area: string;
  durationMinutes: number;
  status: "past" | "current" | "future";
  isDone: boolean;
  icon: keyof typeof Ionicons.glyphMap;
};

const INITIAL_HOURLY: HourlyBlock[] = [
  {
    id: "h1",
    timeRange: "08:00 - 08:45",
    title: "Sabah Rutini, Esneme & Kahvaltı",
    area: "Sağlık",
    durationMinutes: 45,
    status: "past",
    isDone: true,
    icon: "sunny-outline",
  },
  {
    id: "h2",
    timeRange: "09:30 - 11:00",
    title: "TYT Matematik Problem Çözümü",
    area: "Sınav",
    durationMinutes: 90,
    status: "current",
    isDone: false,
    icon: "school-outline",
  },
  {
    id: "h3",
    timeRange: "12:30 - 13:15",
    title: "Öğle Molası & Açık Hava Yürüyüşü",
    area: "Spor",
    durationMinutes: 45,
    status: "future",
    isDone: false,
    icon: "walk-outline",
  },
  {
    id: "h4",
    timeRange: "14:30 - 16:00",
    title: "İngilizce B2 Kelime & Dinleme Pratiği",
    area: "Dil",
    durationMinutes: 90,
    status: "future",
    isDone: false,
    icon: "chatbubble-ellipses-outline",
  },
  {
    id: "h5",
    timeRange: "21:00 - 22:00",
    title: "Kitap Okuma & Gün Sonu Analizi",
    area: "Kitap",
    durationMinutes: 60,
    status: "future",
    isDone: false,
    icon: "book-outline",
  },
];

/**
 * Saatlik Dikey Zaman Blokları Çizelgesi:
 * Canlı zaman çizgisi, geçmiş/şimdiki/gelecek bloklar ve hızlı tamamlama.
 */
export function TodayHourlyTimelineChartCard() {
  const [blocks, setBlocks] = useState<HourlyBlock[]>(INITIAL_HOURLY);

  const toggleDone = (id: string) => {
    setBlocks(prev => prev.map(b => (b.id === id ? { ...b, isDone: !b.isDone } : b)));
  };

  const doneCount = blocks.filter(b => b.isDone).length;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & İlerleme */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="time" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Saatlik Akış Çizelgesi</Text>
            <Text style={styles.cardSubtitle}>Canlı zaman çizgisi ve bloklar</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {doneCount}/{blocks.length} Blok Bitti
          </Text>
        </View>
      </View>

      {/* Dikey Zaman Çizgisi */}
      <View style={styles.timelineContainer}>
        {blocks.map(block => {
          const isCurrent = block.status === "current";

          return (
            <View key={block.id} style={styles.itemWrapper}>
              {/* Sol Zaman ve Çizgi */}
              <View style={styles.timeAxisCol}>
                <Text style={[styles.timeLabel, isCurrent && styles.timeLabelCurrent]}>
                  {block.timeRange.split(" - ")[0]}
                </Text>
                <View style={styles.verticalLine} />
              </View>

              {/* Sağ Blok Kartı */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${block.title}, ${block.timeRange}, ${block.isDone ? "tamamlandı" : "bekliyor"}`}
                onPress={() => toggleDone(block.id)}
                style={[styles.blockCard, isCurrent && styles.blockCardCurrent, block.isDone && styles.blockCardDone]}
              >
                <View style={styles.blockHeader}>
                  <View style={styles.areaBadge}>
                    <Ionicons name={block.icon} size={12} color={mobileTheme.colors.primary} />
                    <Text style={styles.areaBadgeText}>{block.area}</Text>
                  </View>
                  <Text style={styles.durationText}>{block.durationMinutes} dk</Text>

                  {isCurrent && (
                    <View style={styles.liveIndicator}>
                      <View style={styles.liveDot} />
                      <Text style={styles.liveText}>ŞU AN</Text>
                    </View>
                  )}
                </View>

                <View style={styles.blockBody}>
                  <Text
                    style={[
                      styles.blockTitle,
                      block.isDone && styles.blockTitleDone,
                      isCurrent && styles.blockTitleCurrent,
                    ]}
                    numberOfLines={2}
                  >
                    {block.title}
                  </Text>

                  <View style={styles.checkWrap}>
                    <Ionicons
                      name={block.isDone ? "checkmark-circle" : "ellipse-outline"}
                      size={20}
                      color={
                        block.isDone
                          ? mobileTheme.colors.success
                          : isCurrent
                            ? mobileTheme.colors.primary
                            : mobileTheme.colors.textMuted
                      }
                    />
                  </View>
                </View>

                <Text style={styles.timeRangeSub}>{block.timeRange}</Text>
              </Pressable>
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
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  timelineContainer: {
    gap: 6,
  },
  itemWrapper: {
    flexDirection: "row",
    gap: 10,
  },
  timeAxisCol: {
    width: 44,
    alignItems: "center",
  },
  timeLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    marginTop: 4,
  },
  timeLabelCurrent: {
    color: mobileTheme.colors.primary,
    fontWeight: "800",
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: mobileTheme.colors.border,
    marginVertical: 4,
  },
  blockCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 48,
    marginBottom: 6,
  },
  blockCardCurrent: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  blockCardDone: {
    opacity: 0.65,
    backgroundColor: mobileTheme.colors.surface,
  },
  blockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  areaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  areaBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  durationText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  liveText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "800",
    color: mobileTheme.colors.onPrimary,
  },
  blockBody: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  blockTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  blockTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  blockTitleCurrent: {
    color: mobileTheme.colors.primary,
  },
  checkWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  timeRangeSub: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
}));
