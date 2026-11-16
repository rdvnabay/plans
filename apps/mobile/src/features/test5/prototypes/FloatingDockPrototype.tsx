import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function FloatingDockPrototype({ onAreaAction }: Props) {
  const [selectedKey, setSelectedKey] = useState<AreaModuleKey>("exams");

  const activeItem = LIVE_AREAS_DATA.find(i => i.key === selectedKey) ?? LIVE_AREAS_DATA[0];
  const activeTokens = getAreaColorTokens(activeItem.key);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>GLOBAL YÜZEN THUMB-DOCK (HER EKRANDAN ERİŞİM)</Text>
        <Text style={styles.badge}>Fitts Kanunu</Text>
      </View>

      {/* Önizleme: Simüle Edilen Sayfa İçeriği */}
      <View style={styles.mockBackgroundPage}>
        <View style={styles.mockHeaderRow}>
          <Text style={styles.mockPageTitle}>Bugün / Gün Akışı Ekranı</Text>
          <Text style={styles.mockPageSub}>{"Sayfa değişmeden dock'tan alana zıpla"}</Text>
        </View>

        {/* Canlı Alan Hızlı Önizleme Kartı (Dock Üzerinde Uçuşan Popover) */}
        <View style={[styles.floatingCard, { borderColor: activeTokens.color }]}>
          <View style={styles.floatingTop}>
            <View style={[styles.iconBox, { backgroundColor: activeTokens.soft }]}>
              <Ionicons name={activeItem.icon} size={20} color={activeTokens.color} />
            </View>
            <View style={styles.floatingTextWrap}>
              <Text style={styles.floatingTitle}>{activeItem.title}</Text>
              <Text style={styles.floatingDesc}>{activeItem.description}</Text>
            </View>
            <View style={[styles.statBadge, { backgroundColor: activeTokens.soft }]}>
              <Text style={[styles.statBadgeText, { color: activeTokens.color }]}>{activeItem.statValue}</Text>
            </View>
          </View>

          <View style={styles.cardActionsRow}>
            <Text style={styles.lastActText}>Son: {activeItem.lastActivity}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => onAreaAction?.(activeItem.key, "Modüle Git")}
              style={({ pressed }) => [
                styles.openAreaBtn,
                { backgroundColor: activeTokens.color },
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.openAreaBtnText}>Modüle Git</Text>
              <Ionicons name="arrow-forward" size={12} color={mobileTheme.colors.onPrimary} />
            </Pressable>
          </View>
        </View>

        {/* Yüzen macOS / iPad Tarzı Dock Çubuğu */}
        <View style={styles.dockBar}>
          {LIVE_AREAS_DATA.map(item => {
            const isSelected = item.key === selectedKey;
            const tokens = getAreaColorTokens(item.key);
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => setSelectedKey(item.key)}
                style={({ pressed }) => [
                  styles.dockIconNode,
                  isSelected && {
                    backgroundColor: tokens.color,
                    transform: [{ translateY: -4 }],
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name={item.icon} size={18} color={isSelected ? mobileTheme.colors.onPrimary : tokens.color} />
              </Pressable>
            );
          })}
        </View>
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
  mockBackgroundPage: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 12,
  },
  mockHeaderRow: {
    gap: 2,
  },
  mockPageTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  mockPageSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  floatingCard: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
    gap: 8,
    ...mobileTheme.shadow.raised,
  },
  floatingTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  floatingTextWrap: {
    flex: 1,
    gap: 2,
  },
  floatingTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  floatingDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  statBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  statBadgeText: {
    ...mobileTheme.type.captionStrong,
  },
  cardActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  lastActText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  openAreaBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.sm,
  },
  openAreaBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  dockBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    ...mobileTheme.shadow.card,
  },
  dockIconNode: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  pressed: {
    opacity: 0.75,
  },
}));
