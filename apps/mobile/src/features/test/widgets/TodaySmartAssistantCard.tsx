import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type AssistantTip = {
  id: string;
  tag: string;
  title: string;
  desc: string;
  isApplied: boolean;
};

const INITIAL_TIPS: AssistantTip[] = [
  {
    id: "t1",
    tag: "Verimlilik",
    title: "Öğle Odaklanma Penceresi",
    desc: "Verilerine göre saat 14:00 - 15:30 arası odaklanma verimin en üst düzeyde. En zorlu planını bu aralığa kaydırabilirsin.",
    isApplied: false,
  },
  {
    id: "t2",
    tag: "Sağlık",
    title: "Hidrasyon Uyarısı",
    desc: "Günün yarısı geride kaldı ancak su hedefinin %50'sine henüz ulaşamadın. Çalışmaya başlamadan önce 1 bardak su iç.",
    isApplied: false,
  },
  {
    id: "t3",
    tag: "Rutin",
    title: "Akşam Kitap Molası",
    desc: "Yatmadan 45 dakika önce ekranı bırakıp 30 sayfa kitap okumak derin uyku süreni %25 artırabilir.",
    isApplied: true,
  },
];

/**
 * Akıllı Gün Asistanı (Smart Assistant):
 * Günlük alışkanlık ve aktivite verilerine dayalı kişiselleştirilmiş içgörüler.
 */
export function TodaySmartAssistantCard() {
  const [tips, setTips] = useState<AssistantTip[]>(INITIAL_TIPS);

  const toggleApply = (id: string) => {
    setTips(prev => prev.map(item => (item.id === id ? { ...item, isApplied: !item.isApplied } : item)));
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
            <Text style={styles.cardTitle}>Günün Asistanı</Text>
            <Text style={styles.cardSubtitle}>Kişiselleştirilmiş akıllı içgörüler</Text>
          </View>
        </View>

        <View style={styles.aiBadge}>
          <Ionicons name="flash" size={12} color={mobileTheme.colors.primary} />
          <Text style={styles.aiBadgeText}>Öneri</Text>
        </View>
      </View>

      {/* Tavsiyeler Listesi */}
      <View style={styles.tipsList}>
        {tips.map(tip => (
          <View key={tip.id} style={[styles.tipCard, tip.isApplied && styles.tipCardApplied]}>
            <View style={styles.tipHeader}>
              <View style={styles.tagWrap}>
                <Text style={styles.tagText}>{tip.tag}</Text>
              </View>
              <Text style={styles.tipTitle}>{tip.title}</Text>
            </View>

            <Text style={styles.tipDesc}>{tip.desc}</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={tip.isApplied ? "Uygulandı, geri al" : "Tavsiyeyi plana dahil et"}
              onPress={() => toggleApply(tip.id)}
              style={[styles.actionBtn, tip.isApplied && styles.actionBtnApplied]}
            >
              <Ionicons
                name={tip.isApplied ? "checkmark-circle" : "calendar-outline"}
                size={16}
                color={tip.isApplied ? mobileTheme.colors.success : mobileTheme.colors.primary}
              />
              <Text style={[styles.actionBtnText, tip.isApplied && styles.actionBtnTextApplied]}>
                {tip.isApplied ? "Plana Dahil Edildi" : "Bu Öneriyi Uygula"}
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
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  aiBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  tipsList: {
    gap: 10,
  },
  tipCard: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tipCardApplied: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.surface,
  },
  tipHeader: {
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
  tipTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  tipDesc: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 18,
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
