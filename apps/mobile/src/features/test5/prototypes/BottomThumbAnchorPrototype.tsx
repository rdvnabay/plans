import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS } from "../mockData";
import type { PlanAreaKey, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
};

export function BottomThumbAnchorPrototype({ selected, onSelect }: Props) {
  const [showPickerTray, setShowPickerTray] = useState(false);

  const currentArea = PLAN_AREAS.find(a => a.key === selected.areaKey) ?? PLAN_AREAS[0];
  const currentTokens = getPlanAreaTokens(currentArea.key);
  const currentSub = currentArea.subItems.find(s => s.id === selected.subItemId);

  const handleSelectArea = (key: PlanAreaKey) => {
    const area = PLAN_AREAS.find(a => a.key === key);
    onSelect({
      areaKey: key,
      subItemId: area?.subItems[0]?.id,
      customTitle: key === "general" ? selected.customTitle : undefined,
    });
    if (key === "general") {
      setShowPickerTray(false);
    }
  };

  const handleSelectSub = (subId: string) => {
    onSelect({
      ...selected,
      subItemId: subId,
    });
    setShowPickerTray(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topInfo}>
        <Text style={styles.sectionTitle}>1/3 · BAŞPARMAK DOSTU ALT ÇAPA (THUMB-ZONE)</Text>
        <Text style={styles.ergonomyBadge}>Tek El Ergonomisi</Text>
      </View>

      {/* Aktif Seçim Durum Paneli */}
      <View style={[styles.activeStatusCard, { borderColor: currentTokens.color }]}>
        <View style={styles.statusLeft}>
          <View style={[styles.statusIconBox, { backgroundColor: currentTokens.soft }]}>
            <Ionicons name={currentArea.icon} size={18} color={currentTokens.color} />
          </View>
          <View style={styles.statusTextWrap}>
            <Text style={[styles.statusAreaName, { color: currentTokens.color }]}>{currentArea.label}</Text>
            <Text style={styles.statusSubTitle} numberOfLines={1}>
              {selected.areaKey === "general"
                ? selected.customTitle || "Serbest başlık girin"
                : currentSub?.title || "Konu seçilmedi"}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setShowPickerTray(prev => !prev)}
          style={({ pressed }) => [
            styles.changeChip,
            { backgroundColor: currentTokens.soft },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.changeChipText, { color: currentTokens.color }]}>
            {showPickerTray ? "Kapat" : "Değiştir ▾"}
          </Text>
        </Pressable>
      </View>

      {/* Genel Başlık Girişi */}
      {selected.areaKey === "general" && (
        <View style={styles.generalInputWrap}>
          <TextInput
            style={styles.textInput}
            placeholder="Plan başlığını yazın…"
            placeholderTextColor={mobileTheme.colors.textSecondary}
            value={selected.customTitle ?? ""}
            onChangeText={txt => onSelect({ ...selected, customTitle: txt })}
          />
        </View>
      )}

      {/* Başparmak Hizalı Açılır Seçim Tepsisi (Tray) */}
      {showPickerTray && (
        <View style={styles.thumbTray}>
          <Text style={styles.trayLabel}>Başparmakla kolayca kaydır ve seç:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trayScroll}>
            {PLAN_AREAS.map(area => {
              const isSelected = selected.areaKey === area.key;
              const tokens = getPlanAreaTokens(area.key);
              return (
                <Pressable
                  key={area.key}
                  accessibilityRole="button"
                  onPress={() => handleSelectArea(area.key)}
                  style={({ pressed }) => [
                    styles.trayButton,
                    isSelected && {
                      backgroundColor: tokens.color,
                      borderColor: tokens.color,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={area.icon}
                    size={18}
                    color={isSelected ? mobileTheme.colors.onPrimary : tokens.color}
                  />
                  <Text style={[styles.trayButtonText, isSelected && styles.trayButtonTextActive]}>
                    {area.shortLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {selected.areaKey !== "general" && currentArea.subItems.length > 0 && (
            <View style={styles.subTrayDeck}>
              {currentArea.subItems.map(item => {
                const isSubActive = selected.subItemId === item.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => handleSelectSub(item.id)}
                    style={({ pressed }) => [
                      styles.subTrayPill,
                      isSubActive && {
                        backgroundColor: currentTokens.color,
                        borderColor: currentTokens.color,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.subTrayPillText, isSubActive && styles.subTrayPillTextActive]}>
                      {item.title}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 8,
  },
  topInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  ergonomyBadge: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
  },
  activeStatusCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  statusIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  statusTextWrap: {
    flex: 1,
  },
  statusAreaName: {
    ...mobileTheme.type.captionStrong,
  },
  statusSubTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  changeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
  },
  changeChipText: {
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
  thumbTray: {
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  trayLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  trayScroll: {
    gap: 8,
  },
  trayButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minWidth: 64,
    gap: 4,
  },
  trayButtonText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  trayButtonTextActive: {
    color: mobileTheme.colors.onPrimary,
    ...mobileTheme.type.captionStrong,
  },
  subTrayDeck: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  subTrayPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  subTrayPillText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  subTrayPillTextActive: {
    color: mobileTheme.colors.onPrimary,
    ...mobileTheme.type.captionStrong,
  },
  pressed: {
    opacity: 0.75,
  },
}));
