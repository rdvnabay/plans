import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function StoryCirclesPrototype({ onAreaAction }: Props) {
  const [selectedKey, setSelectedKey] = useState<AreaModuleKey>("library");

  const activeItem = LIVE_AREAS_DATA.find(i => i.key === selectedKey) ?? LIVE_AREAS_DATA[0];
  const activeTokens = getAreaColorTokens(activeItem.key);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>HİKAYE HALKALARI · ÜST MİKRO DURUM ŞERİDİ</Text>
        <Text style={styles.badge}>Stories UI</Text>
      </View>

      {/* 1. Üst Story Daireleri Şeridi */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.circlesScroll}>
        {LIVE_AREAS_DATA.map(item => {
          const isSelected = item.key === selectedKey;
          const tokens = getAreaColorTokens(item.key);
          const isComplete = item.progressPercent >= 100;

          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              onPress={() => setSelectedKey(item.key)}
              style={({ pressed }) => [styles.circleNode, pressed && styles.pressed]}
            >
              {/* Dış Halka */}
              <View
                style={[
                  styles.outerRing,
                  {
                    borderColor: tokens.color,
                    borderWidth: isSelected ? 2.5 : 1.5,
                    backgroundColor: isSelected ? tokens.soft : mobileTheme.colors.surface,
                  },
                ]}
              >
                <Ionicons name={item.icon} size={20} color={tokens.color} />
                {isComplete ? (
                  <View style={[styles.doneBadge, { backgroundColor: mobileTheme.colors.success }]}>
                    <Ionicons name="checkmark" size={8} color={mobileTheme.colors.onPrimary} />
                  </View>
                ) : null}
              </View>

              <Text
                style={[styles.circleLabel, isSelected && { color: tokens.color, ...mobileTheme.type.captionStrong }]}
                numberOfLines={1}
              >
                {item.shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 2. Seçili Alanın "Story Kartı" (Aşağıya Açılan Sahne) */}
      <View style={[styles.storyCard, { borderColor: activeTokens.color }]}>
        <View style={styles.storyCardHeader}>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.storyCardTitle}>{activeItem.title}</Text>
            <Text style={styles.storyCardSub}>{activeItem.description}</Text>
          </View>
          <View style={[styles.streakTag, { backgroundColor: activeTokens.soft }]}>
            <Ionicons name="flame" size={13} color={activeTokens.color} />
            <Text style={[styles.streakTagText, { color: activeTokens.color }]}>{activeItem.streakDays} Gün</Text>
          </View>
        </View>

        {/* Canlı İlerleme İstatistiği */}
        <View style={styles.statsBanner}>
          <View style={styles.statCol}>
            <Text style={styles.statColLabel}>{activeItem.statLabel}</Text>
            <Text style={[styles.statColValue, { color: activeTokens.color }]}>{activeItem.statValue}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={styles.statColLabel}>Tamamlanma</Text>
            <Text style={styles.statColValue}>%{activeItem.progressPercent}</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => onAreaAction?.(activeItem.key, activeItem.quickActionLabel)}
          style={({ pressed }) => [
            styles.storyCtaBtn,
            { backgroundColor: activeTokens.color },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.storyCtaBtnText}>{activeItem.quickActionLabel}</Text>
          <Ionicons name="chevron-forward" size={14} color={mobileTheme.colors.onPrimary} />
        </Pressable>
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
  circlesScroll: {
    gap: 12,
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  circleNode: {
    alignItems: "center",
    gap: 4,
    width: 58,
  },
  outerRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  doneBadge: {
    position: "absolute",
    bottom: -1,
    right: -1,
    width: 14,
    height: 14,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
  },
  circleLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  storyCard: {
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
    gap: 12,
    ...mobileTheme.shadow.raised,
  },
  storyCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerTitleWrap: {
    flex: 1,
    gap: 2,
  },
  storyCardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  storyCardSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  streakTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  streakTagText: {
    ...mobileTheme.type.captionStrong,
  },
  statsBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
  },
  statCol: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: mobileTheme.colors.border,
  },
  statColLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  statColValue: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  storyCtaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
  },
  storyCtaBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
