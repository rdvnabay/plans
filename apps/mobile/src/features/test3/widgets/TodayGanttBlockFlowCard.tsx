import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type GanttBlock = {
  id: string;
  title: string;
  timeRange: string;
  durationMins: number;
  area: string;
  widthPercent: number;
  color: string;
};

const GANTT_BLOCKS: GanttBlock[] = [
  {
    id: "b1",
    title: "Sabah Rutini",
    timeRange: "08:00 - 08:45",
    durationMins: 45,
    area: "Spor",
    widthPercent: 18,
    color: mobileTheme.colors.success,
  },
  {
    id: "b2",
    title: "TYT Problem Çözümü",
    timeRange: "09:30 - 11:30",
    durationMins: 120,
    area: "Sınav",
    widthPercent: 32,
    color: mobileTheme.colors.primary,
  },
  {
    id: "b3",
    title: "İngilizce Kelime & Dinleme",
    timeRange: "14:00 - 15:30",
    durationMins: 90,
    area: "Dil",
    widthPercent: 26,
    color: mobileTheme.colors.accent,
  },
  {
    id: "b4",
    title: "Günün Kitabı",
    timeRange: "21:00 - 22:00",
    durationMins: 60,
    area: "Kitap",
    widthPercent: 24,
    color: mobileTheme.colors.textSecondary,
  },
];

/**
 * Yatay Gantt Gün Akış Şeridi:
 * Günlük zaman bloklarının görsel süre orantısı ve boşluk analizi.
 */
export function TodayGanttBlockFlowCard() {
  const [selectedId, setSelectedId] = useState<string>("b2");

  const selected = GANTT_BLOCKS.find(b => b.id === selectedId) ?? GANTT_BLOCKS[1];
  const totalMins = GANTT_BLOCKS.reduce((acc, b) => acc + b.durationMins, 0);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam Planlanan Süre */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="git-commit-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Gantt Gün Akış Şeridi</Text>
            <Text style={styles.cardSubtitle}>Blok süreleri ve zaman dağılımı</Text>
          </View>
        </View>

        <View style={styles.hoursBadge}>
          <Text style={styles.hoursText}>{(totalMins / 60).toFixed(1)} sa Planlı</Text>
        </View>
      </View>

      {/* Yatay Segmentli Gantt Çubuğu */}
      <View style={styles.ganttTrack}>
        {GANTT_BLOCKS.map(item => {
          const isSelected = item.id === selectedId;

          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}, ${item.durationMins} dakika`}
              onPress={() => setSelectedId(item.id)}
              style={[
                styles.ganttSegment,
                { width: `${item.widthPercent}%`, backgroundColor: item.color },
                isSelected && styles.ganttSegmentSelected,
              ]}
            />
          );
        })}
      </View>

      {/* Zaman Cetveli Etiketleri */}
      <View style={styles.scaleRow}>
        <Text style={styles.scaleText}>08:00</Text>
        <Text style={styles.scaleText}>12:00</Text>
        <Text style={styles.scaleText}>16:00</Text>
        <Text style={styles.scaleText}>20:00</Text>
        <Text style={styles.scaleText}>23:00</Text>
      </View>

      {/* Seçili Blok Önizleme Kartı */}
      <View style={styles.selectedBox}>
        <View style={styles.selectedHeader}>
          <View style={[styles.dot, { backgroundColor: selected.color }]} />
          <Text style={styles.selectedTitle}>{selected.title}</Text>
          <Text style={styles.selectedArea}>{selected.area}</Text>
        </View>

        <View style={styles.selectedFooter}>
          <Text style={styles.timeRangeText}>{selected.timeRange}</Text>
          <Text style={styles.durationTag}>{selected.durationMins} dakika planlandı</Text>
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
  hoursBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  hoursText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  ganttTrack: {
    height: 24,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.sm,
    flexDirection: "row",
    overflow: "hidden",
    padding: 2,
    gap: 2,
  },
  ganttSegment: {
    height: "100%",
    borderRadius: 3,
    minHeight: 20,
  },
  ganttSegmentSelected: {
    borderWidth: 2,
    borderColor: mobileTheme.colors.surface,
  },
  scaleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  scaleText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
  selectedBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  selectedHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  selectedTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  selectedArea: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  selectedFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timeRangeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  durationTag: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
