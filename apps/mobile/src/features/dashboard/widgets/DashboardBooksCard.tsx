import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function DashboardBooksCard() {
  const [timerRunning, setTimerRunning] = useState(false);

  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kitaplar alanına git"
        onPress={() => router.push("/library")}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
      >
        {/* Üst İkon ve Sayfa Rozeti */}
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <Ionicons name="book-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.progressBadge}>
            <Text style={styles.progressBadgeText}>%30</Text>
          </View>
        </View>

        {/* Kitap Bilgileri */}
        <View style={styles.infoWrap}>
          <Text style={styles.areaTitle}>KİTAPLAR</Text>
          <Text style={styles.bookTitle} numberOfLines={1}>
            Suç ve Ceza
          </Text>
          <Text style={styles.author} numberOfLines={1}>
            F. Dostoyevski · 142 / 480 sf
          </Text>
        </View>

        {/* İlerleme Çubuğu */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: "30%" }]} />
        </View>
      </Pressable>

      {/* Hızlı Eylem Düğmesi */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={timerRunning ? "Okuma seansını durdur" : "Hızlı okuma seansını başlat"}
        onPress={() => setTimerRunning(prev => !prev)}
        style={({ pressed }) => [styles.actionBtn, timerRunning && styles.actionBtnActive, pressed && styles.pressed]}
      >
        <Ionicons
          name={timerRunning ? "pause" : "play"}
          size={14}
          color={timerRunning ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
        />
        <Text style={[styles.actionBtnText, timerRunning && styles.actionBtnTextActive]}>
          {timerRunning ? "Okunuyor..." : "Hızlı Oku"}
        </Text>
      </Pressable>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    flex: 1,
    padding: 14,
    justifyContent: "space-between",
    minHeight: 180,
  },
  pressable: {
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  progressBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  infoWrap: {
    gap: 2,
  },
  areaTitle: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  bookTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
  },
  author: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  progressTrack: {
    height: 5,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.full,
    overflow: "hidden",
    marginTop: 2,
  },
  progressFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: mobileTheme.radius.full,
  },
  actionBtn: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  actionBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  actionBtnTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
