import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function TodayDynamicIslandNowNextCard() {
  const [remainingMinutes, setRemainingMinutes] = useState(24);
  const [totalMinutes] = useState(50);
  const [isPaused, setIsPaused] = useState(false);

  const progress = Math.min(1, Math.max(0, (totalMinutes - remainingMinutes) / totalMinutes));

  const handleAddTenMinutes = () => {
    setRemainingMinutes(prev => prev + 10);
  };

  const handleCompleteCurrent = () => {
    setRemainingMinutes(0);
  };

  return (
    <Card>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="radio-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Canlı Ada (Now & Next)</Text>
            <Text style={styles.cardSubtitle}>Şu anki odak ve sıradaki geçiş</Text>
          </View>
        </View>
      </View>

      {/* NOW (Şu An) Kapsülü */}
      <View style={styles.nowHeroCard}>
        <View style={styles.nowBadgeRow}>
          <View
            style={[
              styles.liveIndicator,
              { backgroundColor: isPaused ? mobileTheme.colors.warning : mobileTheme.colors.success },
            ]}
          />
          <Text
            style={[styles.liveText, { color: isPaused ? mobileTheme.colors.warning : mobileTheme.colors.success }]}
          >
            {isPaused ? "DURAKLATILDI" : "CANLI ODAK (NOW)"}
          </Text>
          <View style={styles.spacer} />
          <Text style={styles.timerCountdown}>
            {remainingMinutes > 0 ? `${remainingMinutes} dk kaldı` : "Tamamlandı!"}
          </Text>
        </View>

        <Text style={styles.nowTaskTitle}>API Mimarisi & Endpoint Dokümantasyonu</Text>
        <Text style={styles.nowTaskMeta}>Blok: 14:00 - 14:50 · Kategori: Derin Çalışma (Deep Work)</Text>

        <View style={styles.progressContainer}>
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <View style={styles.progressLabelRow}>
            <Text style={styles.progressMicroText}>{Math.round(progress * 100)}% tamamlandı</Text>
            <Text style={styles.progressMicroText}>Hedef: 50 dk</Text>
          </View>
        </View>

        {/* Hızlı Aksiyon Butonları */}
        <View style={styles.actionRow}>
          <Pressable
            style={styles.actionBtn}
            onPress={() => setIsPaused(prev => !prev)}
            accessibilityRole="button"
            accessibilityLabel={isPaused ? "Odağı devam ettir" : "Odağı duraklat"}
          >
            <Ionicons name={isPaused ? "play" : "pause"} size={16} color={mobileTheme.colors.text} />
            <Text style={styles.actionBtnText}>{isPaused ? "Devam Et" : "Duraklat"}</Text>
          </Pressable>

          <Pressable
            style={styles.actionBtn}
            onPress={handleAddTenMinutes}
            accessibilityRole="button"
            accessibilityLabel="Süreyi 10 dakika uzat"
          >
            <Ionicons name="add-circle-outline" size={16} color={mobileTheme.colors.text} />
            <Text style={styles.actionBtnText}>+10 Dk</Text>
          </Pressable>

          <Pressable
            style={[styles.actionBtn, styles.actionBtnSuccess]}
            onPress={handleCompleteCurrent}
            accessibilityRole="button"
            accessibilityLabel="Mevcut odağı tamamla"
          >
            <Ionicons name="checkmark-circle" size={16} color={mobileTheme.colors.success} />
            <Text style={[styles.actionBtnText, { color: mobileTheme.colors.success }]}>Tamamla</Text>
          </Pressable>
        </View>
      </View>

      {/* NEXT (Sırada) Şeridi */}
      <View style={styles.nextBar}>
        <View style={styles.nextIconBox}>
          <Text style={styles.nextTag}>SIRADA</Text>
        </View>

        <View style={styles.nextInfo}>
          <Text style={styles.nextTime}>15:00 - 15:30 (10 dk mola sonrası)</Text>
          <Text style={styles.nextTitle} numberOfLines={1}>
            Mobil Ekran İncelemesi & Testleri
          </Text>
        </View>

        <View style={styles.prepPill}>
          <Text style={styles.prepPillText}>Hazırlık Gerekli</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  nowHeroCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    marginBottom: 10,
  },
  nowBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  liveText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  spacer: {
    flex: 1,
  },
  timerCountdown: {
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  nowTaskTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    marginBottom: 4,
  },
  nowTaskMeta: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    marginBottom: 10,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 3,
  },
  progressLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  progressMicroText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-start",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  actionBtnSuccess: {
    borderColor: mobileTheme.colors.success,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  nextBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    gap: 10,
  },
  nextIconBox: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  nextTag: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: mobileTheme.colors.textMuted,
  },
  nextInfo: {
    flex: 1,
  },
  nextTime: {
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    marginBottom: 2,
  },
  nextTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  prepPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  prepPillText: {
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.warning,
  },
}));
