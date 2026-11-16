import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function SplitCategoryRailPrototype({ onAreaAction }: Props) {
  const [selectedKey, setSelectedKey] = useState<AreaModuleKey>("exams");

  const activeItem = LIVE_AREAS_DATA.find(i => i.key === selectedKey) ?? LIVE_AREAS_DATA[0];
  const activeTokens = getAreaColorTokens(activeItem.key);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>SPLIT CATEGORY RAIL · DİKEY RAY & DİNAMİK SAHNE</Text>
        <Text style={styles.badge}>Master-Detail</Text>
      </View>

      {/* Split Ekran Düzeni: Sol Dikey Ray + Sağ Canlı Sahne */}
      <View style={styles.splitShell}>
        {/* Sol Ray */}
        <View style={styles.leftRail}>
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
                  styles.railTab,
                  isSelected && {
                    backgroundColor: tokens.color,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name={item.icon} size={18} color={isSelected ? mobileTheme.colors.onPrimary : tokens.color} />
              </Pressable>
            );
          })}
        </View>

        {/* Sağ Sahne (Detay & Canlı Kontrol Paneli) */}
        <View style={styles.rightStage}>
          <View style={styles.stageHeader}>
            <View style={[styles.stageIconWrap, { backgroundColor: activeTokens.soft }]}>
              <Ionicons name={activeItem.icon} size={20} color={activeTokens.color} />
            </View>
            <View style={styles.stageTitleWrap}>
              <Text style={styles.stageTitle}>{activeItem.title}</Text>
              <Text style={styles.stageDesc}>{activeItem.description}</Text>
            </View>
          </View>

          {/* İstatistikler */}
          <View style={[styles.stageStatCard, { borderColor: activeTokens.color }]}>
            <Text style={styles.stageStatLabel}>{activeItem.statLabel}</Text>
            <Text style={[styles.stageStatNum, { color: activeTokens.color }]}>{activeItem.statValue}</Text>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${activeItem.progressPercent}%`, backgroundColor: activeTokens.color },
                ]}
              />
            </View>
          </View>

          {/* Aksiyon Butonu */}
          <Pressable
            accessibilityRole="button"
            onPress={() => onAreaAction?.(activeItem.key, activeItem.quickActionLabel)}
            style={({ pressed }) => [
              styles.stageActionBtn,
              { backgroundColor: activeTokens.color },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.stageActionText}>{activeItem.quickActionLabel}</Text>
          </Pressable>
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
  splitShell: {
    flexDirection: "row",
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
    minHeight: 230,
  },
  leftRail: {
    width: 52,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingVertical: 8,
    alignItems: "center",
    gap: 6,
    borderRightWidth: 1,
    borderRightColor: mobileTheme.colors.border,
  },
  railTab: {
    width: 38,
    height: 38,
    borderRadius: mobileTheme.radius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  rightStage: {
    flex: 1,
    padding: 14,
    justifyContent: "space-between",
    gap: 10,
  },
  stageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stageIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  stageTitleWrap: {
    flex: 1,
    gap: 2,
  },
  stageTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  stageDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  stageStatCard: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1.5,
    gap: 4,
  },
  stageStatLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  stageStatNum: {
    ...mobileTheme.type.titleSm,
  },
  progressTrack: {
    height: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    marginTop: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
  },
  stageActionBtn: {
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  stageActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
