import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

type TimeSlotFilter = "all" | "morning" | "afternoon" | "evening";

export function TimelineMatrixPrototype({ onAreaAction }: Props) {
  const [activeSlot, setActiveSlot] = useState<TimeSlotFilter>("evening"); // Akşam varsayılan

  const filteredAreas =
    activeSlot === "all" ? LIVE_AREAS_DATA : LIVE_AREAS_DATA.filter(item => item.timeSlot === activeSlot);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>ZAMAN AKIŞ MATRİSİ · GÜNÜN RİTMİ</Text>
        <Text style={styles.badge}>Contextual UI</Text>
      </View>

      {/* Günün Zaman Dilimi Filtre Çubuğu */}
      <View style={styles.slotFiltersRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setActiveSlot("morning")}
          style={[styles.slotTab, activeSlot === "morning" && styles.slotTabActive]}
        >
          <Ionicons
            name="sunny-outline"
            size={14}
            color={activeSlot === "morning" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.slotTabText, activeSlot === "morning" && styles.slotTabTextActive]}>Sabah</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setActiveSlot("afternoon")}
          style={[styles.slotTab, activeSlot === "afternoon" && styles.slotTabActive]}
        >
          <Ionicons
            name="flash-outline"
            size={14}
            color={activeSlot === "afternoon" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.slotTabText, activeSlot === "afternoon" && styles.slotTabTextActive]}>Öğlen / Odak</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setActiveSlot("evening")}
          style={[styles.slotTab, activeSlot === "evening" && styles.slotTabActive]}
        >
          <Ionicons
            name="moon-outline"
            size={14}
            color={activeSlot === "evening" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.slotTabText, activeSlot === "evening" && styles.slotTabTextActive]}>
            Akşam / Kapanış
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setActiveSlot("all")}
          style={[styles.slotTab, activeSlot === "all" && styles.slotTabActive]}
        >
          <Text style={[styles.slotTabText, activeSlot === "all" && styles.slotTabTextActive]}>Tümü</Text>
        </Pressable>
      </View>

      {/* Seçilen Zaman Diliminde Öne Çıkan Alan Kartları */}
      <View style={styles.timelineCardsStack}>
        {filteredAreas.map(item => {
          const tokens = getAreaColorTokens(item.key);
          return (
            <View key={item.key} style={[styles.timelineCard, { borderColor: tokens.color }]}>
              <View style={[styles.cardLeftIcon, { backgroundColor: tokens.soft }]}>
                <Ionicons name={item.icon} size={20} color={tokens.color} />
              </View>

              <View style={styles.cardContent}>
                <View style={styles.cardTopLine}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <View style={[styles.badgePill, { backgroundColor: tokens.soft }]}>
                    <Text style={[styles.badgePillText, { color: tokens.color }]}>{item.statValue}</Text>
                  </View>
                </View>
                <Text style={styles.cardSubText}>{item.description}</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => onAreaAction?.(item.key, item.quickActionLabel)}
                style={({ pressed }) => [
                  styles.ctaIconBtn,
                  { backgroundColor: tokens.color },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="arrow-forward" size={14} color={mobileTheme.colors.onPrimary} />
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  badge: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  slotFiltersRow: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: 3,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  slotTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
  },
  slotTabActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  slotTabText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  slotTabTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  timelineCardsStack: {
    gap: 8,
    marginTop: 2,
  },
  timelineCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
  },
  cardLeftIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  cardContent: {
    flex: 1,
    gap: 2,
  },
  cardTopLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  badgePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  badgePillText: {
    ...mobileTheme.type.captionStrong,
  },
  cardSubText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  ctaIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.75,
  },
}));
