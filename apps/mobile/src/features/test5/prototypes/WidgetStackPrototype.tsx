import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function WidgetStackPrototype({ onAreaAction }: Props) {
  const [activeWidgetIndex, setActiveWidgetIndex] = useState(0);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>AKLAN İÇİ WIDGET YIĞINI (SMART STACK)</Text>
        <Text style={styles.badge}>Zero-Click Info</Text>
      </View>

      {/* Yatay Kaydırılabilir Apple Tarzı Canlı Widget Kartları */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.widgetsScroll}>
        {LIVE_AREAS_DATA.map((item, idx) => {
          const tokens = getAreaColorTokens(item.key);
          const isSelected = activeWidgetIndex === idx;

          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              onPress={() => setActiveWidgetIndex(idx)}
              style={({ pressed }) => [
                styles.widgetCard,
                isSelected && {
                  borderColor: tokens.color,
                  borderWidth: 2,
                },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.widgetTop}>
                <View style={[styles.widgetIcon, { backgroundColor: tokens.soft }]}>
                  <Ionicons name={item.icon} size={22} color={tokens.color} />
                </View>
                <View style={[styles.pctBadge, { backgroundColor: tokens.soft }]}>
                  <Text style={[styles.pctBadgeText, { color: tokens.color }]}>%{item.progressPercent}</Text>
                </View>
              </View>

              <View style={styles.widgetBody}>
                <Text style={styles.widgetTitle}>{item.title}</Text>
                <Text style={styles.widgetBigStat}>{item.statValue}</Text>
                <Text style={styles.widgetSubStat}>{item.statLabel}</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => onAreaAction?.(item.key, item.quickActionLabel)}
                style={({ pressed }) => [
                  styles.widgetActionBtn,
                  { backgroundColor: tokens.color },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.widgetActionText}>{item.quickActionLabel}</Text>
              </Pressable>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Sayfalama Noktaları (Pagination Indicators) */}
      <View style={styles.dotsRow}>
        {LIVE_AREAS_DATA.map((item, idx) => (
          <View
            key={item.key}
            style={[
              styles.dot,
              activeWidgetIndex === idx && [styles.dotActive, { backgroundColor: getAreaColorTokens(item.key).color }],
            ]}
          />
        ))}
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
  widgetsScroll: {
    gap: 10,
    paddingVertical: 4,
  },
  widgetCard: {
    width: 170,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    justifyContent: "space-between",
    gap: 10,
    ...mobileTheme.shadow.raised,
  },
  widgetTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  widgetIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  pctBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  pctBadgeText: {
    ...mobileTheme.type.captionStrong,
  },
  widgetBody: {
    gap: 2,
  },
  widgetTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  widgetBigStat: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  widgetSubStat: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  widgetActionBtn: {
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  widgetActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.border,
  },
  dotActive: {
    width: 16,
  },
  pressed: {
    opacity: 0.75,
  },
}));
