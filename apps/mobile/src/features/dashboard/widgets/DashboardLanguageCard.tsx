import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function DashboardLanguageCard() {
  const [learned, setLearned] = useState(false);

  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dil öğrenme alanına git"
        onPress={() => router.push("/language")}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
      >
        {/* Üst İkon ve Kelime Kartı Rozeti */}
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <Ionicons name="language-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>GÜNÜN KELİMESİ</Text>
          </View>
        </View>

        {/* Kelime ve Anlamı */}
        <View style={styles.infoWrap}>
          <Text style={styles.areaTitle}>İNGİLİZCE B1</Text>
          <Text style={styles.word} numberOfLines={1}>
            Serendipity
          </Text>
          <Text style={styles.meaning} numberOfLines={2}>
            Beklenmedik anda gelen güzel tesadüf; mutlu keşif.
          </Text>
        </View>
      </Pressable>

      {/* Mikro Eylem Butonu */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={learned ? "Kelime öğrenildi olarak işaretlendi" : "Kelimeyi öğrendim olarak işaretle"}
        onPress={() => setLearned(prev => !prev)}
        style={({ pressed }) => [styles.actionBtn, learned && styles.actionBtnActive, pressed && styles.pressed]}
      >
        <Ionicons
          name={learned ? "checkmark-circle" : "flash-outline"}
          size={14}
          color={learned ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
        />
        <Text style={[styles.actionBtnText, learned && styles.actionBtnTextActive]}>
          {learned ? "Öğrendim ✓" : "Öğrendim"}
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
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
    color: mobileTheme.colors.primary,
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
  word: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  meaning: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 15,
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
