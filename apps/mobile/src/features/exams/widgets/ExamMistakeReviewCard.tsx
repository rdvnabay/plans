import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type MistakeItem = {
  id: string;
  subject: string;
  topic: string;
  reason: "dikkat" | "eksik" | "sure";
  date: string;
  isResolved: boolean;
};

const INITIAL_MISTAKES: MistakeItem[] = [
  {
    id: "m1",
    subject: "Matematik",
    topic: "Türev Maksimum-Minimum Problemleri",
    reason: "eksik",
    date: "Bugün",
    isResolved: false,
  },
  {
    id: "m2",
    subject: "Fizik",
    topic: "Elektriksel Potansiyel ve İş",
    reason: "dikkat",
    date: "Dün",
    isResolved: false,
  },
  {
    id: "m3",
    subject: "Türkçe",
    topic: "Paragrafta Anlatım Akışını Bozan Cümle",
    reason: "sure",
    date: "2 gün önce",
    isResolved: false,
  },
  {
    id: "m4",
    subject: "Kimya",
    topic: "Gaz Karışımları ve Kısmi Basınç",
    reason: "dikkat",
    date: "3 gün önce",
    isResolved: true,
  },
];

/**
 * Hatalı Soru / Yanlış Defteri Kartı: Hata nedenleri dağılımı,
 * biriken yanlış sorular ve interaktif öğrenme kuyruğu.
 */
export function ExamMistakeReviewCard() {
  const [mistakes, setMistakes] = useState<MistakeItem[]>(INITIAL_MISTAKES);
  const [selectedFilter, setSelectedFilter] = useState<"all" | "dikkat" | "eksik" | "sure">("all");

  const toggleResolved = (id: string) => {
    setMistakes(prev => prev.map(m => (m.id === id ? { ...m, isResolved: !m.isResolved } : m)));
  };

  const filtered = mistakes.filter(m => {
    if (selectedFilter === "all") return true;
    return m.reason === selectedFilter;
  });

  const unresolvedCount = mistakes.filter(m => !m.isResolved).length;
  const reasonAttentionCount = mistakes.filter(m => m.reason === "dikkat").length;
  const reasonMissingCount = mistakes.filter(m => m.reason === "eksik").length;
  const reasonTimeCount = mistakes.filter(m => m.reason === "sure").length;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Çözülmeyi Bekleyen Sayısı */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="clipboard-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Yanlış Defteri</Text>
            <Text style={styles.cardSubtitle}>Hatalı soru havuzu ve analiz</Text>
          </View>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{unresolvedCount} Soru Bekliyor</Text>
        </View>
      </View>

      {/* Hata Sebepleri Özeti */}
      <View style={styles.reasonRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Dikkat hataları: ${reasonAttentionCount}`}
          onPress={() => setSelectedFilter(selectedFilter === "dikkat" ? "all" : "dikkat")}
          style={[styles.reasonChip, selectedFilter === "dikkat" && styles.reasonChipActive]}
        >
          <View style={[styles.reasonDot, { backgroundColor: mobileTheme.colors.warning }]} />
          <Text style={styles.reasonText}>Dikkat ({reasonAttentionCount})</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Konu eksikleri: ${reasonMissingCount}`}
          onPress={() => setSelectedFilter(selectedFilter === "eksik" ? "all" : "eksik")}
          style={[styles.reasonChip, selectedFilter === "eksik" && styles.reasonChipActive]}
        >
          <View style={[styles.reasonDot, { backgroundColor: mobileTheme.colors.danger }]} />
          <Text style={styles.reasonText}>Konu Eksiği ({reasonMissingCount})</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Süre yetersizliği hataları: ${reasonTimeCount}`}
          onPress={() => setSelectedFilter(selectedFilter === "sure" ? "all" : "sure")}
          style={[styles.reasonChip, selectedFilter === "sure" && styles.reasonChipActive]}
        >
          <View style={[styles.reasonDot, { backgroundColor: mobileTheme.colors.accent }]} />
          <Text style={styles.reasonText}>Süre ({reasonTimeCount})</Text>
        </Pressable>
      </View>

      {/* Soru Listesi */}
      <View style={styles.listContainer}>
        {filtered.map(item => {
          const reasonLabel =
            item.reason === "dikkat" ? "Dikkat Hatası" : item.reason === "eksik" ? "Konu Eksiği" : "Süre / Yetişmedi";

          const reasonColor =
            item.reason === "dikkat"
              ? mobileTheme.colors.warning
              : item.reason === "eksik"
                ? mobileTheme.colors.danger
                : mobileTheme.colors.accent;

          return (
            <View key={item.id} style={[styles.itemCard, item.isResolved && styles.itemCardResolved]}>
              <View style={styles.itemHeader}>
                <View style={styles.itemBadgeRow}>
                  <View style={styles.subjectBadge}>
                    <Text style={styles.subjectBadgeText}>{item.subject}</Text>
                  </View>
                  <View style={[styles.reasonTag, { backgroundColor: `${reasonColor}18` }]}>
                    <Text style={[styles.reasonTagText, { color: reasonColor }]}>{reasonLabel}</Text>
                  </View>
                </View>
                <Text style={styles.itemDate}>{item.date}</Text>
              </View>

              <Text style={[styles.topicTitle, item.isResolved && styles.topicTitleResolved]} numberOfLines={2}>
                {item.topic}
              </Text>

              <View style={styles.itemFooter}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.isResolved ? "Geri al" : "Çözüldü olarak işaretle"}
                  onPress={() => toggleResolved(item.id)}
                  style={[
                    styles.resolveButton,
                    item.isResolved ? styles.resolveButtonDone : styles.resolveButtonPending,
                  ]}
                >
                  <Ionicons
                    name={item.isResolved ? "checkmark-circle" : "checkmark-circle-outline"}
                    size={16}
                    color={item.isResolved ? mobileTheme.colors.success : mobileTheme.colors.textSecondary}
                  />
                  <Text style={[styles.resolveText, item.isResolved && styles.resolveTextDone]}>
                    {item.isResolved ? "Çözüldü ve Pekiştirildi" : "Hata Çözüldü Olarak İşaretle"}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      {/* Toplu Çözüm Aksiyon Butonu */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kalan tüm hatalı soruları çöz"
        style={styles.reviewAllButton}
      >
        <Ionicons name="repeat-outline" size={18} color={mobileTheme.colors.onPrimary} />
        <Text style={styles.reviewAllText}>Yanlış Defterini Çalıştır ({unresolvedCount} Soru)</Text>
      </Pressable>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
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
  countBadge: {
    backgroundColor: mobileTheme.colors.dangerSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  countText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.danger,
  },
  reasonRow: {
    flexDirection: "row",
    gap: 8,
  },
  reasonChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 48,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 6,
  },
  reasonChipActive: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  reasonDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  reasonText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  listContainer: {
    gap: 10,
  },
  itemCard: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  itemCardResolved: {
    opacity: 0.65,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemBadgeRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  subjectBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  subjectBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  reasonTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  reasonTagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
  },
  itemDate: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  topicTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  topicTitleResolved: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  itemFooter: {
    paddingTop: 4,
  },
  resolveButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 48,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: mobileTheme.radius.sm,
  },
  resolveButtonPending: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  resolveButtonDone: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  resolveText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  resolveTextDone: {
    color: mobileTheme.colors.success,
    fontWeight: "600",
  },
  reviewAllButton: {
    minHeight: 48,
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: mobileTheme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  reviewAllText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.onPrimary,
  },
}));
