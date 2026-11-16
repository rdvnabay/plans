import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS, RECENT_SHORTCUTS } from "../mockData";
import type { PlanAreaKey, RecentFocusShortcut, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
};

export function AdaptiveRecentPrototype({ selected, onSelect }: Props) {
  const [showAllAreas, setShowAllAreas] = useState(false);

  const currentArea = PLAN_AREAS.find(a => a.key === selected.areaKey) ?? PLAN_AREAS[0];
  const currentTokens = getPlanAreaTokens(currentArea.key);

  const handleSelectShortcut = (shortcut: RecentFocusShortcut) => {
    onSelect({
      areaKey: shortcut.areaKey,
      subItemId: shortcut.subItemId,
    });
    setShowAllAreas(false);
  };

  const handleSelectArea = (key: PlanAreaKey) => {
    const area = PLAN_AREAS.find(a => a.key === key);
    onSelect({
      areaKey: key,
      subItemId: area?.subItems[0]?.id,
      customTitle: key === "general" ? selected.customTitle : undefined,
    });
  };

  const handleSelectSub = (subId: string) => {
    onSelect({
      ...selected,
      subItemId: subId,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleWithIcon}>
          <Ionicons name="flash" size={14} color={mobileTheme.colors.warning} />
          <Text style={styles.sectionTitle}>1/3 · ADAPTİF ODAK & HIZLI KESTİRMELER</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowAllAreas(prev => !prev)}
          style={styles.toggleAllBtn}
        >
          <Text style={styles.toggleAllText}>{showAllAreas ? "Kestirmelere dön" : "Tüm Alanlar ▾"}</Text>
        </Pressable>
      </View>

      {/* 1. SEVİYE: Sık Kullanılan 1-Tık Odak Kestirmeleri (Pareto İlkesi) */}
      {!showAllAreas ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shortcutsRow}>
          {RECENT_SHORTCUTS.map(sc => {
            const isMatch = selected.areaKey === sc.areaKey && selected.subItemId === sc.subItemId;
            const tokens = getPlanAreaTokens(sc.areaKey);
            return (
              <Pressable
                key={sc.id}
                accessibilityRole="button"
                accessibilityLabel={sc.label}
                onPress={() => handleSelectShortcut(sc)}
                style={({ pressed }) => [
                  styles.shortcutCard,
                  isMatch && {
                    borderColor: tokens.color,
                    backgroundColor: tokens.soft,
                    borderWidth: 1.5,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.shortcutIconWrap, { backgroundColor: tokens.soft }]}>
                  <Ionicons name={sc.icon} size={15} color={tokens.color} />
                </View>
                <View style={styles.shortcutTextWrap}>
                  <Text
                    style={[
                      styles.shortcutLabel,
                      isMatch && { color: tokens.color, ...mobileTheme.type.captionStrong },
                    ]}
                    numberOfLines={1}
                  >
                    {sc.label}
                  </Text>
                  <Text style={styles.shortcutSub} numberOfLines={1}>
                    {sc.subLabel}
                  </Text>
                </View>
                {isMatch ? <Ionicons name="checkmark-circle" size={14} color={tokens.color} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        /* 2. SEVİYE: Tüm Alanları Gösteren Kompakt Çip Tablası */
        <View style={styles.allAreasWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.allAreasScroll}>
            {PLAN_AREAS.map(area => {
              const isSelected = selected.areaKey === area.key;
              const tokens = getPlanAreaTokens(area.key);
              return (
                <Pressable
                  key={area.key}
                  accessibilityRole="button"
                  onPress={() => handleSelectArea(area.key)}
                  style={({ pressed }) => [
                    styles.areaPill,
                    isSelected && {
                      backgroundColor: tokens.color,
                      borderColor: tokens.color,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={area.icon}
                    size={13}
                    color={isSelected ? mobileTheme.colors.onPrimary : tokens.color}
                  />
                  <Text style={[styles.areaPillText, isSelected && styles.areaPillTextActive]}>{area.shortLabel}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {selected.areaKey !== "general" && currentArea.subItems.length > 0 && (
            <View style={styles.subPillsDeck}>
              {currentArea.subItems.map(item => {
                const isSubActive = selected.subItemId === item.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => handleSelectSub(item.id)}
                    style={({ pressed }) => [
                      styles.subPillMini,
                      isSubActive && {
                        backgroundColor: currentTokens.color,
                        borderColor: currentTokens.color,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.subPillMiniText, isSubActive && styles.subPillMiniTextActive]}>
                      {item.title}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      )}

      {selected.areaKey === "general" && (
        <View style={styles.generalInputWrap}>
          <TextInput
            style={styles.textInput}
            placeholder="Serbest plan başlığı…"
            placeholderTextColor={mobileTheme.colors.textSecondary}
            value={selected.customTitle ?? ""}
            onChangeText={txt => onSelect({ ...selected, customTitle: txt })}
          />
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
  titleWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  toggleAllBtn: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  toggleAllText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  shortcutsRow: {
    gap: 8,
  },
  shortcutCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minWidth: 130,
  },
  shortcutIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  shortcutTextWrap: {
    flex: 1,
  },
  shortcutLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  shortcutSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  allAreasWrap: {
    gap: 8,
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  allAreasScroll: {
    gap: 6,
  },
  areaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  areaPillText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  areaPillTextActive: {
    color: mobileTheme.colors.onPrimary,
    ...mobileTheme.type.captionStrong,
  },
  subPillsDeck: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  subPillMini: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  subPillMiniText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  subPillMiniTextActive: {
    color: mobileTheme.colors.onPrimary,
    ...mobileTheme.type.captionStrong,
  },
  generalInputWrap: {
    marginTop: 2,
  },
  textInput: {
    height: 38,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.sm,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  pressed: {
    opacity: 0.75,
  },
}));
