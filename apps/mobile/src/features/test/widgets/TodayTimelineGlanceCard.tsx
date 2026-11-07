import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type TimelineBlock = {
  id: string;
  time: string;
  title: string;
  area: string;
  status: "done" | "current" | "upcoming";
};

const INITIAL_BLOCKS: TimelineBlock[] = [
  { id: "1", time: "08:00 - 08:30", title: "Sabah Rutini & Esneme", area: "Spor", status: "done" },
  { id: "2", time: "09:30 - 10:45", title: "TYT Matematik Problem Çözümü", area: "Sınav", status: "current" },
  { id: "3", time: "12:30 - 13:15", title: "Öğle Molası & Açık Hava Yürüyüşü", area: "Genel", status: "upcoming" },
  { id: "4", time: "15:00 - 16:00", title: "İngilizce B2 Kelime & Dinleme", area: "Dil", status: "upcoming" },
  { id: "5", time: "21:00 - 22:00", title: "Günün Kitabı: 30 Sayfa Okuma", area: "Kitap", status: "upcoming" },
];

/**
 * Günün Saatlik Çizelgesi (Timeline Glance):
 * Saat blokları, şu anki durum göstergesi ve hızlı tamamlama.
 */
export function TodayTimelineGlanceCard() {
  const [blocks, setBlocks] = useState<TimelineBlock[]>(INITIAL_BLOCKS);

  const toggleStatus = (id: string) => {
    setBlocks(prev =>
      prev.map(item => {
        if (item.id === id) {
          const nextStatus = item.status === "done" ? "upcoming" : "done";
          return { ...item, status: nextStatus };
        }
        return item;
      })
    );
  };

  const doneCount = blocks.filter(b => b.status === "done").length;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & İlerleme */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="time-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günün Zaman Çizelgesi</Text>
            <Text style={styles.cardSubtitle}>Saat saat planlanan bloklar</Text>
          </View>
        </View>

        <View style={styles.progressBadge}>
          <Text style={styles.progressBadgeText}>
            {doneCount}/{blocks.length} Tamam
          </Text>
        </View>
      </View>

      {/* Zaman Çizgisi Listesi */}
      <View style={styles.timelineList}>
        {blocks.map(block => {
          const isDone = block.status === "done";
          const isCurrent = block.status === "current";

          return (
            <Pressable
              key={block.id}
              accessibilityRole="button"
              accessibilityLabel={`${block.title}, ${block.time}. ${isDone ? "Tamamlandı" : "Bekliyor"}`}
              onPress={() => toggleStatus(block.id)}
              style={[styles.blockRow, isCurrent && styles.blockRowCurrent, isDone && styles.blockRowDone]}
            >
              <View style={styles.statusCol}>
                <Ionicons
                  name={isDone ? "checkmark-circle" : isCurrent ? "time" : "ellipse-outline"}
                  size={18}
                  color={
                    isDone
                      ? mobileTheme.colors.success
                      : isCurrent
                        ? mobileTheme.colors.primary
                        : mobileTheme.colors.textMuted
                  }
                />
              </View>

              <View style={styles.infoCol}>
                <View style={styles.timeTagRow}>
                  <Text style={[styles.timeText, isCurrent && styles.timeTextCurrent]}>{block.time}</Text>
                  <View style={styles.areaTag}>
                    <Text style={styles.areaTagText}>{block.area}</Text>
                  </View>
                </View>

                <Text
                  style={[styles.blockTitle, isDone && styles.blockTitleDone, isCurrent && styles.blockTitleCurrent]}
                  numberOfLines={1}
                >
                  {block.title}
                </Text>
              </View>

              {isCurrent && (
                <View style={styles.nowBadge}>
                  <Text style={styles.nowBadgeText}>Şu An</Text>
                </View>
              )}
            </Pressable>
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
  progressBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  progressBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  timelineList: {
    gap: 8,
  },
  blockRow: {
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
  blockRowCurrent: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  blockRowDone: {
    opacity: 0.65,
  },
  statusCol: {
    alignItems: "center",
    justifyContent: "center",
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  timeTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  timeTextCurrent: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  areaTag: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.sm,
  },
  areaTagText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  blockTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  blockTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  blockTitleCurrent: {
    color: mobileTheme.colors.primary,
  },
  nowBadge: {
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  nowBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },
}));
