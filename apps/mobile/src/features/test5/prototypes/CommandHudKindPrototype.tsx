import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS } from "../mockData";
import type { PlanAreaKey, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
};

export function CommandHudKindPrototype({ selected, onSelect }: Props) {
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

  const handleCustomTitleChange = (text: string) => {
    onSelect({
      ...selected,
      customTitle: text,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.sectionTitle}>1/3 · NANO KOMUT ÇUBUĞU (POWER HUD)</Text>
        <Text style={styles.ratioBadge}>Kompakt %12 Alan</Text>
      </View>

      {/* Ultra Kompakt İkonik Segment Dock */}
      <View style={styles.dockBar}>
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
                styles.dockButton,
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
            </Pressable>
          );
        })}
      </View>

      {/* Canlı Durum ve Hızlı Filtre Satırı */}
      <View style={styles.subHudRow}>
        <View style={styles.areaIndicator}>
          <View style={[styles.indicatorDot, { backgroundColor: currentTokens.color }]} />
          <Text style={[styles.areaName, { color: currentTokens.color }]}>{currentArea.label}</Text>
        </View>

        {selected.areaKey === "general" ? (
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.textInput}
              placeholder="Örn: E-posta temizliği, planlama…"
              placeholderTextColor={mobileTheme.colors.textSecondary}
              value={selected.customTitle ?? ""}
              onChangeText={handleCustomTitleChange}
            />
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPills}>
            {currentArea.subItems.map(item => {
              const isSubSelected = selected.subItemId === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => handleSelectSub(item.id)}
                  style={({ pressed }) => [
                    styles.nanoPill,
                    isSubSelected && {
                      backgroundColor: currentTokens.color,
                      borderColor: currentTokens.color,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.nanoPillText,
                      isSubSelected && {
                        color: mobileTheme.colors.onPrimary,
                        ...mobileTheme.type.captionStrong,
                      },
                    ]}
                  >
                    {item.title}
                  </Text>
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
    gap: 6,
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  ratioBadge: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  dockBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surface,
    padding: 3,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  dockButton: {
    flex: 1,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: mobileTheme.radius.xs,
  },
  subHudRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  areaIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  areaName: {
    ...mobileTheme.type.captionStrong,
  },
  inputWrap: {
    flex: 1,
  },
  textInput: {
    height: 30,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.xs,
    paddingHorizontal: 8,
    color: mobileTheme.colors.text,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    ...mobileTheme.type.caption,
  },
  horizontalPills: {
    gap: 6,
    paddingRight: 4,
  },
  nanoPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  nanoPillText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  pressed: {
    opacity: 0.7,
  },
}));
