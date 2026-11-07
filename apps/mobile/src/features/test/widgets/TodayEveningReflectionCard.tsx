import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type ReflectionProps = {
  isClosed?: boolean;
};

/**
 * Akşam Muhasebesi & Günü Kapatma (Evening Reflection):
 * Gün sonu değerlendirmesi, şükran ve yarına hazırlık kartı.
 */
export function TodayEveningReflectionCard({ isClosed = false }: ReflectionProps) {
  const [closed, setClosed] = useState(isClosed);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="moon-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günü Kapatma Muhasebesi</Text>
            <Text style={styles.cardSubtitle}>Zihni dinlendir, yarına hazır ol</Text>
          </View>
        </View>

        <View style={[styles.statusBadge, closed && styles.statusBadgeDone]}>
          <Text style={[styles.statusBadgeText, closed && styles.statusBadgeTextDone]}>
            {closed ? "Gün Kapatıldı" : "Akşam Ritüeli"}
          </Text>
        </View>
      </View>

      {/* 3 Muhasebe Sorusu / Önizleme */}
      <View style={styles.questionList}>
        <View style={styles.qItem}>
          <View style={styles.qDot} />
          <View style={styles.qTextCol}>
            <Text style={styles.qLabel}>Bugünün en büyük başarısı:</Text>
            <Text style={styles.qVal}>TYT Matematik 120 soruluk hedef tamamlandı.</Text>
          </View>
        </View>

        <View style={styles.qItem}>
          <View style={styles.qDot} />
          <View style={styles.qTextCol}>
            <Text style={styles.qLabel}>Neyi daha iyi yapabilirdin?</Text>
            <Text style={styles.qVal}>Öğle sonrası telefon bildirimlerini erken sessize alabilirdim.</Text>
          </View>
        </View>

        <View style={styles.qItem}>
          <View style={[styles.qDot, { backgroundColor: mobileTheme.colors.accent }]} />
          <View style={styles.qTextCol}>
            <Text style={styles.qLabel}>Yarının 1 numaralı önceliği:</Text>
            <Text style={styles.qVal}>İntegral konu tekrarı ve 40 soru çözümü.</Text>
          </View>
        </View>
      </View>

      {/* Günü Kapat Butonu */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={closed ? "Günü yeniden aç" : "Günü kapat ve değerlendirmeyi kaydet"}
        onPress={() => setClosed(prev => !prev)}
        style={[styles.actionBtn, closed ? styles.actionBtnDone : styles.actionBtnPending]}
      >
        <Ionicons
          name={closed ? "checkmark-circle" : "checkmark-done-circle-outline"}
          size={18}
          color={closed ? mobileTheme.colors.success : mobileTheme.colors.onPrimary}
        />
        <Text style={[styles.actionBtnText, closed && styles.actionBtnTextDone]}>
          {closed ? "Gün Kapatıldı ve Kaydedildi" : "Günü Kapat & Değerlendir"}
        </Text>
      </Pressable>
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
  statusBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  statusBadgeDone: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  statusBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  statusBadgeTextDone: {
    color: mobileTheme.colors.success,
  },
  questionList: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  qItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  qDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
    marginTop: 6,
  },
  qTextCol: {
    flex: 1,
    gap: 2,
  },
  qLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  qVal: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.text,
    lineHeight: 16,
  },
  actionBtn: {
    minHeight: 48,
    borderRadius: mobileTheme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  actionBtnPending: {
    backgroundColor: mobileTheme.colors.primary,
  },
  actionBtnDone: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.success,
  },
  actionBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.onPrimary,
  },
  actionBtnTextDone: {
    color: mobileTheme.colors.success,
  },
}));
