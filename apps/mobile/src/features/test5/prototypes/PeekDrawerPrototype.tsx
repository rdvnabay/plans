import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function PeekDrawerPrototype({ onAreaAction }: Props) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>HIZLI ALAN KONTROL PERDESİ (PEEK HUD)</Text>
        <Text style={styles.badge}>Transient UI</Text>
      </View>

      {/* Perde Tetikleyici / Tutamaç */}
      <Pressable
        accessibilityRole="button"
        onPress={() => setIsOpen(prev => !prev)}
        style={({ pressed }) => [styles.handleBar, pressed && styles.pressed]}
      >
        <View style={styles.handleIndicator} />
        <View style={styles.handleTextRow}>
          <Ionicons name={isOpen ? "chevron-up" : "chevron-down"} size={14} color={mobileTheme.colors.primary} />
          <Text style={styles.handleText}>{isOpen ? "Alanlar Perdesini Gizle" : "Alanlar Hızlı Perdesini Çek ▾"}</Text>
        </View>
      </Pressable>

      {/* Açılan Geçici HUD Perdesi */}
      {isOpen && (
        <View style={styles.drawerCard}>
          <Text style={styles.drawerPrompt}>Mevcut işini bölmeden hızlıca bir alana göz at veya eylem tetikle:</Text>

          <View style={styles.tilesGrid}>
            {LIVE_AREAS_DATA.map(item => {
              const tokens = getAreaColorTokens(item.key);
              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  onPress={() => onAreaAction?.(item.key, item.quickActionLabel)}
                  style={({ pressed }) => [styles.hudTile, { borderColor: tokens.color }, pressed && styles.pressed]}
                >
                  <View style={styles.hudTileTop}>
                    <View style={[styles.tileIconCircle, { backgroundColor: tokens.soft }]}>
                      <Ionicons name={item.icon} size={16} color={tokens.color} />
                    </View>
                    <Text style={[styles.tileStatBadge, { color: tokens.color }]}>{item.statValue}</Text>
                  </View>

                  <Text style={styles.tileTitle} numberOfLines={1}>
                    {item.shortLabel}
                  </Text>

                  <View style={[styles.tileActionTag, { backgroundColor: tokens.soft }]}>
                    <Text style={[styles.tileActionText, { color: tokens.color }]}>{item.quickActionLabel}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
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
  handleBar: {
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  handleIndicator: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.border,
  },
  handleTextRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  handleText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  drawerCard: {
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
    ...mobileTheme.shadow.raised,
  },
  drawerPrompt: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  tilesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  hudTile: {
    width: "31.5%",
    padding: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    gap: 4,
  },
  hudTileTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tileIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  tileStatBadge: {
    ...mobileTheme.type.captionStrong,
  },
  tileTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  tileActionTag: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.xs,
    alignItems: "center",
    marginTop: 2,
  },
  tileActionText: {
    ...mobileTheme.type.captionStrong,
  },
  pressed: {
    opacity: 0.75,
  },
}));
