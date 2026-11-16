import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function SpotlightCommandPrototype({ onAreaAction }: Props) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAreas = LIVE_AREAS_DATA.filter(
    item =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.shortLabel.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>SPOTLIGHT LAUNCHER · DOĞRUDAN EYLEM PALETİ</Text>
        <Text style={styles.badge}>Direct Manipulation</Text>
      </View>

      {/* Arama ve Komut Giriş Çubuğu */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={mobileTheme.colors.primary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Alan veya eylem ara… (Örn: kitap, tyt, koşu, bütçe)"
          placeholderTextColor={mobileTheme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
            <Ionicons name="close-circle" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>
        ) : (
          <View style={styles.shortcutTag}>
            <Text style={styles.shortcutTagText}>Cmd+K</Text>
          </View>
        )}
      </View>

      {/* Sonuçlar / Hızlı Işınlanma Listesi */}
      <View style={styles.resultsStack}>
        {filteredAreas.slice(0, 4).map(item => {
          const tokens = getAreaColorTokens(item.key);
          return (
            <View key={item.key} style={styles.resultItem}>
              <View style={[styles.iconWrap, { backgroundColor: tokens.soft }]}>
                <Ionicons name={item.icon} size={18} color={tokens.color} />
              </View>
              <View style={styles.textWrap}>
                <View style={styles.titleLine}>
                  <Text style={styles.areaTitle}>{item.title}</Text>
                  <Text style={[styles.statValue, { color: tokens.color }]}>{item.statValue}</Text>
                </View>
                <Text style={styles.areaDesc} numberOfLines={1}>
                  {item.description}
                </Text>
              </View>

              {/* Doğrudan Aksiyon Tetiği */}
              <Pressable
                accessibilityRole="button"
                onPress={() => onAreaAction?.(item.key, item.quickActionLabel)}
                style={({ pressed }) => [
                  styles.actionBtn,
                  { backgroundColor: tokens.soft, borderColor: tokens.color },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.actionBtnText, { color: tokens.color }]}>{item.quickActionLabel}</Text>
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
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
  },
  searchInput: {
    flex: 1,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  shortcutTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.xs,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  shortcutTagText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  resultsStack: {
    gap: 6,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  titleLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  areaTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  statValue: {
    ...mobileTheme.type.captionStrong,
  },
  areaDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
  },
  actionBtnText: {
    ...mobileTheme.type.captionStrong,
  },
  pressed: {
    opacity: 0.75,
  },
}));
