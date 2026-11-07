import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { moduleCatalog } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

export type BentoGridProps = {
  activeStreakDays?: number;
  todayMinutes?: number;
};

/**
 * Bento Izgarası (Bento Dashboard Grid)
 * Apple/Nothing OS tarzı asimetrik modern kart düzeni.
 * Kartların üzerinde doğrudan 1 dokunuşluk mikro eylem sunar ("Zero-Navigation").
 */
export function BentoGrid({ activeStreakDays = 7, todayMinutes = 65 }: BentoGridProps) {
  // Mikro eylem durumları (canlı geri bildirim için)
  const [fardDone, setFardDone] = useState(false);
  const [readingTimerActive, setReadingTimerActive] = useState(false);
  const [vocabDone, setVocabDone] = useState(false);

  const navigateTo = (key: string) => {
    const mod = moduleCatalog.find(m => m.key === key);
    if (mod) {
      router.push(mod.route);
    }
  };

  return (
    <View style={styles.container}>
      {/* Günlük Hızlı Durum Hapları */}
      <View style={styles.metricsPillsRow}>
        <View style={styles.metricPill}>
          <Ionicons name="flame" size={14} color={mobileTheme.colors.warning} />
          <Text style={styles.metricPillText}>{activeStreakDays} gün seri</Text>
        </View>
        <View style={styles.metricPill}>
          <Ionicons name="time-outline" size={14} color={mobileTheme.colors.primary} />
          <Text style={styles.metricPillText}>{todayMinutes} dk odak</Text>
        </View>
        <View style={styles.metricPill}>
          <Ionicons name="checkmark-done" size={14} color={mobileTheme.colors.success} />
          <Text style={styles.metricPillText}>4/6 alan aktif</Text>
        </View>
      </View>

      {/* 1. Büyük Hero Bento Kartı: İslami Gelişim */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="İslami gelişim detayına git"
        onPress={() => navigateTo("islam")}
        style={({ pressed }) => [styles.heroBento, pressed && styles.pressed]}
      >
        <View style={styles.heroTop}>
          <View style={styles.heroTitleGroup}>
            <View style={[styles.iconCircle, { backgroundColor: mobileTheme.colors.accentSoft }]}>
              <Ionicons name="moon-outline" size={20} color={mobileTheme.colors.primary} />
            </View>
            <View>
              <Text style={styles.heroTitle}>İslami Gelişim</Text>
              <Text style={styles.heroSubtitle}>Sıradaki: İkindi Namazı</Text>
            </View>
          </View>
          <View style={styles.progressBadge}>
            <Text style={styles.progressBadgeText}>{fardDone ? "4/5 farz" : "3/5 farz"}</Text>
          </View>
        </View>

        <View style={styles.heroActionRow}>
          <Text style={styles.heroNote}>Hatim: %5 · 30. sayfa</Text>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: fardDone }}
            accessibilityLabel="İkindi namazını işaretle"
            onPress={e => {
              e.stopPropagation();
              setFardDone(prev => !prev);
            }}
            style={({ pressed }) => [
              styles.actionButton,
              fardDone && styles.actionButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={fardDone ? "checkmark-circle" : "add-circle-outline"}
              size={16}
              color={fardDone ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
            />
            <Text style={[styles.actionButtonText, fardDone && styles.actionButtonTextActive]}>
              {fardDone ? "İkindi Kılındı" : "İkindi'yi Kıldım"}
            </Text>
          </Pressable>
        </View>
      </Pressable>

      {/* 2'li İkiz Bento Kartları: Kitaplar & Dil */}
      <View style={styles.twinRow}>
        {/* Kitaplar */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kitaplar alanına git"
          onPress={() => navigateTo("library")}
          style={({ pressed }) => [styles.twinCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.miniIcon, { backgroundColor: mobileTheme.colors.surfaceRaised }]}>
              <Ionicons name="book-outline" size={16} color={mobileTheme.colors.primary} />
            </View>
            <Text style={styles.cardScore}>28 sf</Text>
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.cardTitle}>Kitaplar</Text>
            <Text style={styles.cardDesc} numberOfLines={1}>
              Suç ve Ceza
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={readingTimerActive ? "Okuma seansını durdur" : "Okuma seansını başlat"}
            onPress={e => {
              e.stopPropagation();
              setReadingTimerActive(prev => !prev);
            }}
            style={({ pressed }) => [
              styles.miniActionButton,
              readingTimerActive && styles.miniActionButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={readingTimerActive ? "pause" : "play"}
              size={12}
              color={readingTimerActive ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
            />
            <Text style={[styles.miniActionText, readingTimerActive && styles.miniActionTextActive]}>
              {readingTimerActive ? "Okunuyor" : "Oku (Başlat)"}
            </Text>
          </Pressable>
        </Pressable>

        {/* Dil Öğrenme */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dil öğrenme alanına git"
          onPress={() => navigateTo("language")}
          style={({ pressed }) => [styles.twinCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.miniIcon, { backgroundColor: mobileTheme.colors.surfaceRaised }]}>
              <Ionicons name="language-outline" size={16} color={mobileTheme.colors.primary} />
            </View>
            <Text style={styles.cardScore}>15 kart</Text>
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.cardTitle}>Dil Öğrenme</Text>
            <Text style={styles.cardDesc} numberOfLines={1}>
              İngilizce A2 Tekrar
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kelime tekrarı yap"
            onPress={e => {
              e.stopPropagation();
              setVocabDone(prev => !prev);
            }}
            style={({ pressed }) => [
              styles.miniActionButton,
              vocabDone && styles.miniActionButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={vocabDone ? "checkmark" : "flash-outline"}
              size={12}
              color={vocabDone ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
            />
            <Text style={[styles.miniActionText, vocabDone && styles.miniActionTextActive]}>
              {vocabDone ? "Tekrar Bitti" : "Hızlı Pratik"}
            </Text>
          </Pressable>
        </Pressable>
      </View>

      {/* 3'lü Kompakt Mikro Kartlar: Spor, Sınav, Bütçe */}
      <View style={styles.trioRow}>
        {[
          { key: "sports", icon: "fitness-outline" as const, title: "Spor", value: "45 dk" },
          { key: "exams", icon: "school-outline" as const, title: "Sınav", value: "60 s." },
          { key: "budget", icon: "wallet-outline" as const, title: "Bütçe", value: "₺420" },
        ].map(item => (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={`${item.title} detayına git`}
            onPress={() => navigateTo(item.key)}
            style={({ pressed }) => [styles.trioCard, pressed && styles.pressed]}
          >
            <Ionicons name={item.icon} size={18} color={mobileTheme.colors.primary} />
            <Text style={styles.trioTitle}>{item.title}</Text>
            <Text style={styles.trioValue}>{item.value}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 12,
  },
  metricsPillsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 2,
  },
  metricPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  metricPillText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  heroBento: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  heroSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  progressBadge: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
  },
  progressBadgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  heroActionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  heroNote: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
    minHeight: 38,
  },
  actionButtonActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  actionButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  actionButtonTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  twinRow: {
    flexDirection: "row",
    gap: 12,
  },
  twinCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    justifyContent: "space-between",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  miniIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cardScore: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  cardBody: {
    gap: 2,
  },
  cardTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardDesc: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  miniActionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surface,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 34,
  },
  miniActionButtonActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  miniActionText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  miniActionTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  trioRow: {
    flexDirection: "row",
    gap: 10,
  },
  trioCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: mobileTheme.touchTarget.min,
  },
  trioTitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  trioValue: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.75,
  },
}))
