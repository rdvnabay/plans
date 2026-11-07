import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type CoachInsight = {
  id: string;
  category: "Strateji" | "Tekrar" | "Odak";
  title: string;
  description: string;
  priority: "high" | "medium";
  applied: boolean;
};

const INITIAL_INSIGHTS: CoachInsight[] = [
  {
    id: "c1",
    category: "Strateji",
    title: "Geometri Süre Yönetimi",
    description:
      "Denemede ilk 20 Matematik sorusuna 38 dk harcadın ve Geometri'ye yalnızca 10 dk kaldı. Sıralamada Geometri'yi Türkçe sonrasına almayı dene.",
    priority: "high",
    applied: false,
  },
  {
    id: "c2",
    category: "Tekrar",
    title: "Biyoloji 'Hücresel Solunum' Hatırlatması",
    description:
      "14 gün önce çalıştığın Hücresel Solunum konusundan son denemede 2 hata yaptın. Hafıza eğrisine göre 30 dakikalık hızlı tekrar önerilir.",
    priority: "medium",
    applied: false,
  },
  {
    id: "c3",
    category: "Odak",
    title: "Sabah Zirve Odak Saatleri",
    description:
      "Verilerine göre soru çözme hızın 09:30 - 11:30 arasında %28 daha yüksek. En çok zorlandığın konuları bu saat dilimine planla.",
    priority: "medium",
    applied: true,
  },
];

/**
 * Akıllı Sınav Koçu İçgörüleri: Deneme ve çalışma verilerine dayalı
 * kişiselleştirilmiş strateji, tekrar ve zaman tavsiyeleri.
 */
export function ExamCoachInsightsCard() {
  const [insights, setInsights] = useState<CoachInsight[]>(INITIAL_INSIGHTS);

  const toggleApply = (id: string) => {
    setInsights(prev => prev.map(item => (item.id === id ? { ...item, applied: !item.applied } : item)));
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Koç Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="sparkles" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Sınav Koçu Tavsiyeleri</Text>
            <Text style={styles.cardSubtitle}>Yapay zeka deneme analizi</Text>
          </View>
        </View>

        <View style={styles.aiBadge}>
          <Ionicons name="flash" size={12} color={mobileTheme.colors.primary} />
          <Text style={styles.aiText}>Akıllı Analiz</Text>
        </View>
      </View>

      {/* Tavsiyeler Listesi */}
      <View style={styles.insightsList}>
        {insights.map(item => (
          <View key={item.id} style={[styles.insightCard, item.applied && styles.insightCardApplied]}>
            <View style={styles.insightTop}>
              <View style={styles.badgeRow}>
                <View
                  style={[
                    styles.catBadge,
                    {
                      backgroundColor:
                        item.category === "Strateji"
                          ? mobileTheme.colors.primarySoft
                          : item.category === "Tekrar"
                            ? mobileTheme.colors.accentSoft
                            : mobileTheme.colors.surfaceRaised,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catText,
                      {
                        color:
                          item.category === "Strateji"
                            ? mobileTheme.colors.primary
                            : item.category === "Tekrar"
                              ? mobileTheme.colors.onAccent
                              : mobileTheme.colors.textSecondary,
                      },
                    ]}
                  >
                    {item.category}
                  </Text>
                </View>

                {item.priority === "high" && (
                  <View style={styles.priorityBadge}>
                    <Text style={styles.priorityText}>Önemli</Text>
                  </View>
                )}
              </View>

              <Text style={styles.insightTitle}>{item.title}</Text>
            </View>

            <Text style={styles.insightDesc}>{item.description}</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.applied ? "Uygulandı, geri al" : "Bu tavsiyeyi plana dahil et"}
              onPress={() => toggleApply(item.id)}
              style={[styles.actionBtn, item.applied ? styles.actionBtnDone : styles.actionBtnPending]}
            >
              <Ionicons
                name={item.applied ? "checkmark-circle" : "calendar-outline"}
                size={16}
                color={item.applied ? mobileTheme.colors.success : mobileTheme.colors.primary}
              />
              <Text style={[styles.actionBtnText, item.applied && styles.actionBtnTextDone]}>
                {item.applied ? "Plana Dahil Edildi" : "Bu Tavsiyeyi Uygula"}
              </Text>
            </Pressable>
          </View>
        ))}
      </View>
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
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  aiText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  insightsList: {
    gap: 10,
  },
  insightCard: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  insightCardApplied: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.surface,
  },
  insightTop: {
    gap: 4,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  catBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  catText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
  },
  priorityBadge: {
    backgroundColor: mobileTheme.colors.dangerSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  priorityText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.danger,
  },
  insightTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
    marginTop: 2,
  },
  insightDesc: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 18,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 48,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    marginTop: 2,
  },
  actionBtnPending: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionBtnDone: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  actionBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  actionBtnTextDone: {
    color: mobileTheme.colors.success,
  },
}));
