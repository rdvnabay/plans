import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS } from "../mockData";
import type { PlanAreaKey, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
};

export function TwoTierSegmentPrototype({ selected, onSelect }: Props) {
  const currentArea = PLAN_AREAS.find(a => a.key === selected.areaKey) ?? PLAN_AREAS[0];
  const currentTokens = getPlanAreaTokens(currentArea.key);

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
      <View style={styles.topHeader}>
        <Text style={styles.sectionTitle}>1/3 · ÇALIŞMA ALANI & KONU</Text>
        <Text style={[styles.activeStatus, { color: currentTokens.color }]}>{currentArea.label}</Text>
      </View>

      {/* 1. ÜST RAY: Sabit Segment Kontrolü */}
      <View style={styles.tier1Deck}>
        {PLAN_AREAS.map(area => {
          const isSelected = selected.areaKey === area.key;
          const tokens = getPlanAreaTokens(area.key);
          return (
            <Pressable
              key={area.key}
              accessibilityRole="button"
              accessibilityLabel={area.label}
              onPress={() => handleSelectArea(area.key)}
              style={({ pressed }) => [
                styles.tier1Btn,
                isSelected && {
                  backgroundColor: tokens.color,
                },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={area.icon}
                size={16}
                color={isSelected ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.tier1Label, isSelected && styles.tier1LabelActive]} numberOfLines={1}>
                {area.shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 2. ALT RAY: Canlı Alt Konu / Kayıt Rayı */}
      <View style={styles.tier2Wrapper}>
        {selected.areaKey === "general" ? (
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.textInput}
              placeholder="Planına kısa bir başlık yaz…"
              placeholderTextColor={mobileTheme.colors.textSecondary}
              value={selected.customTitle ?? ""}
              onChangeText={txt => onSelect({ ...selected, customTitle: txt })}
            />
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tier2Scroll}>
            {currentArea.subItems.map(item => {
              const isSubSelected = selected.subItemId === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => handleSelectSub(item.id)}
                  style={({ pressed }) => [
                    styles.tier2Pill,
                    isSubSelected && {
                      backgroundColor: currentTokens.color,
                      borderColor: currentTokens.color,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.tier2PillText, isSubSelected && styles.tier2PillTextActive]}>{item.title}</Text>
                  {item.badge ? (
                    <View
                      style={[
                        styles.tier2Badge,
                        isSubSelected && { backgroundColor: mobileTheme.colors.onPrimaryOverlay },
                      ]}
                    >
                      <Text style={[styles.tier2BadgeText, isSubSelected && { color: mobileTheme.colors.onPrimary }]}>
                        {item.badge}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 8,
  },
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  activeStatus: {
    ...mobileTheme.type.captionStrong,
  },
  tier1Deck: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: 3,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tier1Btn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    gap: 2,
  },
  tier1Label: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  tier1LabelActive: {
    color: mobileTheme.colors.onPrimary,
    ...mobileTheme.type.captionStrong,
  },
  tier2Wrapper: {
    minHeight: 38,
    justifyContent: "center",
  },
  tier2Scroll: {
    gap: 6,
    alignItems: "center",
  },
  tier2Pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tier2PillText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  tier2PillTextActive: {
    color: mobileTheme.colors.onPrimary,
    ...mobileTheme.type.captionStrong,
  },
  tier2Badge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  tier2BadgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  inputWrap: {
    flex: 1,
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
