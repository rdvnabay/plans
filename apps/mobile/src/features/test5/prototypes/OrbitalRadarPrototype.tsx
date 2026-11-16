import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function OrbitalRadarPrototype({ onAreaAction }: Props) {
  const [selectedKey, setSelectedKey] = useState<AreaModuleKey>("exams");

  const selectedItem = LIVE_AREAS_DATA.find(i => i.key === selectedKey) ?? LIVE_AREAS_DATA[0];
  const selectedTokens = getAreaColorTokens(selectedItem.key);

  const averageProgress = Math.round(
    LIVE_AREAS_DATA.reduce((acc, curr) => acc + curr.progressPercent, 0) / LIVE_AREAS_DATA.length
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>YAŞAM ÇARKI & BÜTÜNSEL GELİŞİM RADARI</Text>
        <Text style={styles.badge}>Wheel of Life</Text>
      </View>

      {/* Dairesel Radar Merkezi & Dilim Butonları */}
      <View style={styles.radarWrapper}>
        <View style={styles.radarCenterCircle}>
          <Text style={styles.radarScoreLabel}>Haftalık Denge</Text>
          <Text style={styles.radarScoreBig}>%{averageProgress}</Text>
          <Text style={styles.radarScoreSub}>7 Alan Aktif</Text>
        </View>

        {/* Çevredeki Orbital Dilimler */}
        <View style={styles.orbitalNodesRow}>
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
                  styles.orbitalNode,
                  isSelected && {
                    borderColor: tokens.color,
                    backgroundColor: tokens.soft,
                    borderWidth: 2,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name={item.icon} size={16} color={tokens.color} />
                <Text
                  style={[
                    styles.orbitalNodeLabel,
                    isSelected && { color: tokens.color, ...mobileTheme.type.captionStrong },
                  ]}
                  numberOfLines={1}
                >
                  {item.shortLabel}
                </Text>
                <Text style={styles.orbitalNodePct}>%{item.progressPercent}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Seçilen Dilimin İnteraktif Odak Kartı */}
      <View style={[styles.detailHero, { borderColor: selectedTokens.color }]}>
        <View style={styles.detailTop}>
          <View style={[styles.detailIcon, { backgroundColor: selectedTokens.soft }]}>
            <Ionicons name={selectedItem.icon} size={22} color={selectedTokens.color} />
          </View>
          <View style={styles.detailTextWrap}>
            <Text style={styles.detailTitle}>{selectedItem.title}</Text>
            <Text style={styles.detailSub}>{selectedItem.description}</Text>
          </View>
          <View style={styles.detailStatBox}>
            <Text style={[styles.detailStatNum, { color: selectedTokens.color }]}>{selectedItem.statValue}</Text>
            <Text style={styles.detailStatUnit}>{selectedItem.statLabel}</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => onAreaAction?.(selectedItem.key, selectedItem.quickActionLabel)}
          style={({ pressed }) => [
            styles.actionTriggerBtn,
            { backgroundColor: selectedTokens.color },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.actionTriggerText}>{selectedItem.quickActionLabel}</Text>
          <Ionicons name="arrow-forward" size={14} color={mobileTheme.colors.onPrimary} />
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
  radarWrapper: {
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    gap: 12,
  },
  radarCenterCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 3,
    borderColor: mobileTheme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    gap: 1,
  },
  radarScoreLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  radarScoreBig: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
  },
  radarScoreSub: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  orbitalNodesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
  },
  orbitalNode: {
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minWidth: 46,
    gap: 2,
  },
  orbitalNodeLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  orbitalNodePct: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  detailHero: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
    gap: 10,
  },
  detailTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  detailTextWrap: {
    flex: 1,
    gap: 2,
  },
  detailTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  detailSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  detailStatBox: {
    alignItems: "flex-end",
  },
  detailStatNum: {
    ...mobileTheme.type.bodyStrong,
  },
  detailStatUnit: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  actionTriggerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.sm,
  },
  actionTriggerText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
