import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type ActionSuggestion = {
  id: string;
  tag: string;
  title: string;
  desc: string;
  isApplied: boolean;
};

const SUGGESTIONS: ActionSuggestion[] = [
  {
    id: "s1",
    tag: "Denge",
    title: "Cumartesi Kitap Telafisi",
    desc: "Kitap okuma hedefin haftalık %60'ta kaldı. Yarın sabah 45 dakikalık okuma oturumuyla hedefi yakalayabilirsin.",
    isApplied: false,
  },
  {
    id: "s2",
    tag: "Bütçe",
    title: "Yemek Harcama Limiti",
    desc: "Dışarıda yemek bütçesi haftalık limitin %85'ine ulaştı. Pazar gününe kadar ev yemeği planlayarak tasarruf et.",
    isApplied: true,
  },
];

/**
 * Yapay Zeka Haftalık Gelişim Karnesi:
 * Tüm alanları çapraz analiz ederek haftalık telafi ve denge planı sunar.
 */
export function PanoAiWeeklyAdvisorCard() {
  const [items, setItems] = useState<ActionSuggestion[]>(SUGGESTIONS);

  const toggleApply = (id: string) => {
    setItems(prev => prev.map(item => (item.id === id ? { ...item, isApplied: !item.isApplied } : item)));
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & AI Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="sparkles" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Gelişim Danışmanı</Text>
            <Text style={styles.cardSubtitle}>Haftalık yapay zeka çapraz analizi</Text>
          </View>
        </View>

        <View style={styles.aiBadge}>
          <Text style={styles.aiBadgeText}>Akıllı Karakter</Text>
        </View>
      </View>

      {/* Genel Analiz Özeti */}
      <View style={styles.summaryBox}>
        <Text style={styles.summaryTitle}>Haftalık Genel Durum: %82 Başarılı</Text>
        <Text style={styles.summaryDesc}>
          Sınav Hazırlığı ve İslami Gelişim alanlarında ivmen zirvede. Ancak Kitap ve Bütçe hedeflerinde telafi
          gerekiyor.
        </Text>
      </View>

      {/* Aksiyon Önerileri */}
      <View style={styles.suggestionList}>
        {items.map(sugg => (
          <View key={sugg.id} style={[styles.suggCard, sugg.isApplied && styles.suggCardApplied]}>
            <View style={styles.suggTop}>
              <View style={styles.tagWrap}>
                <Text style={styles.tagText}>{sugg.tag}</Text>
              </View>
              <Text style={styles.suggTitle}>{sugg.title}</Text>
            </View>

            <Text style={styles.suggDesc}>{sugg.desc}</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={sugg.isApplied ? "Uygulandı, geri al" : "Bu tavsiyeyi plana dahil et"}
              onPress={() => toggleApply(sugg.id)}
              style={[styles.actionBtn, sugg.isApplied && styles.actionBtnApplied]}
            >
              <Ionicons
                name={sugg.isApplied ? "checkmark-circle" : "calendar-outline"}
                size={16}
                color={sugg.isApplied ? mobileTheme.colors.success : mobileTheme.colors.primary}
              />
              <Text style={[styles.actionBtnText, sugg.isApplied && styles.actionBtnTextApplied]}>
                {sugg.isApplied ? "Haftalık Plana Eklendi" : "Bu Aksiyonu Planla"}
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
  aiBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  aiBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  summaryBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  summaryTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  summaryDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 16,
  },
  suggestionList: {
    gap: 10,
  },
  suggCard: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  suggCardApplied: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.surface,
  },
  suggTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tagWrap: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  tagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  suggTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  suggDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 16,
  },
  actionBtn: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 12,
  },
  actionBtnApplied: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  actionBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  actionBtnTextApplied: {
    color: mobileTheme.colors.success,
  },
}));
