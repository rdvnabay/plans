import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type MoodType = "high" | "calm" | "tired" | "stressed";

type MoodOption = {
  id: MoodType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  desc: string;
};

const MOODS: MoodOption[] = [
  { id: "high", label: "Zirve Enerji", icon: "flash", desc: "Zorlu görevler için ideal" },
  { id: "calm", label: "Dengeli", icon: "sunny", desc: "Sakin ve odaklı" },
  { id: "tired", label: "Yorgun", icon: "cafe-outline", desc: "Hafif mola önerilir" },
  { id: "stressed", label: "Yoğun", icon: "pulse", desc: "Nefes molası ver" },
];

/**
 * Enerji & Ruh Hali Takibi:
 * Gün içi enerji seviyesi seçimi ve tavsiye mekanizması.
 */
export function TodayEnergyMoodCard() {
  const [selectedMood, setSelectedMood] = useState<MoodType>("high");

  const activeMood = MOODS.find(m => m.id === selectedMood) ?? MOODS[0];

  return (
    <Card style={styles.card}>
      {/* Üst Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="battery-charging-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Enerji & Ruh Hali</Text>
            <Text style={styles.cardSubtitle}>Şu an nasıl hissediyorsun?</Text>
          </View>
        </View>

        <View style={styles.timeTag}>
          <Text style={styles.timeTagText}>Öğle Yoklaması</Text>
        </View>
      </View>

      {/* 4 Seviyeli Seçici Grid */}
      <View style={styles.moodGrid}>
        {MOODS.map(item => {
          const isSelected = item.id === selectedMood;

          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`Ruh hali: ${item.label}`}
              onPress={() => setSelectedMood(item.id)}
              style={[styles.moodTile, isSelected && styles.moodTileSelected]}
            >
              <View style={[styles.moodIconWrap, isSelected && styles.moodIconWrapSelected]}>
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={isSelected ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
                />
              </View>

              <Text style={[styles.moodLabel, isSelected && styles.moodLabelSelected]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Seçili Durum Tavsiyesi */}
      <View style={styles.adviceBox}>
        <Ionicons name="sparkles-outline" size={16} color={mobileTheme.colors.primary} />
        <View style={styles.adviceContent}>
          <Text style={styles.adviceTitle}>{activeMood.label} Tespit Edildi</Text>
          <Text style={styles.adviceDesc}>{activeMood.desc}</Text>
        </View>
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
  timeTag: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  timeTagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  moodGrid: {
    flexDirection: "row",
    gap: 8,
  },
  moodTile: {
    flex: 1,
    minHeight: 48,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  moodTileSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  moodIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  moodIconWrapSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  moodLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  moodLabelSelected: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  adviceBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  adviceContent: {
    flex: 1,
  },
  adviceTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  adviceDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
}));
