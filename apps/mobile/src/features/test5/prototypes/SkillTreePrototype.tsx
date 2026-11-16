import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function SkillTreePrototype({ onAreaAction }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>GELİŞİM BECERİ AĞACI (SKILL TREE & RPG)</Text>
        <Text style={styles.badge}>Oyunlaştırma</Text>
      </View>

      {/* Beceri Ağacı Kartları */}
      <View style={styles.treeStack}>
        {LIVE_AREAS_DATA.map(item => {
          const tokens = getAreaColorTokens(item.key);
          const xpPercent = Math.min(100, Math.round((item.xp / item.nextLevelXp) * 100));

          return (
            <View key={item.key} style={[styles.skillNode, { borderColor: tokens.color }]}>
              {/* Sol: Seviye Rozeti */}
              <View style={[styles.levelOrb, { backgroundColor: tokens.color }]}>
                <Text style={styles.levelOrbText}>Lv.{item.level}</Text>
              </View>

              {/* Orta: Bilgi ve XP Barı */}
              <View style={styles.skillContent}>
                <View style={styles.titleRow}>
                  <Text style={styles.skillTitle}>{item.title}</Text>
                  <View style={styles.xpTextWrap}>
                    <Text style={[styles.xpText, { color: tokens.color }]}>
                      {item.xp}/{item.nextLevelXp} XP
                    </Text>
                  </View>
                </View>

                {/* XP İlerleme Çubuğu */}
                <View style={styles.xpTrack}>
                  <View style={[styles.xpFill, { width: `${xpPercent}%`, backgroundColor: tokens.color }]} />
                </View>

                <View style={styles.subRow}>
                  <Text style={styles.lastActText}>Son: {item.lastActivity}</Text>
                  <View style={styles.streakWrap}>
                    <Ionicons name="flame" size={12} color={mobileTheme.colors.warning} />
                    <Text style={styles.streakCount}>{item.streakDays} gün seri</Text>
                  </View>
                </View>
              </View>

              {/* Sağ: Seviye Atlama / Görev Butonu */}
              <Pressable
                accessibilityRole="button"
                onPress={() => onAreaAction?.(item.key, "+XP Kazan")}
                style={({ pressed }) => [styles.xpGainBtn, { backgroundColor: tokens.soft }, pressed && styles.pressed]}
              >
                <Ionicons name="flash" size={14} color={tokens.color} />
                <Text style={[styles.xpGainBtnText, { color: tokens.color }]}>+XP</Text>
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
  treeStack: {
    gap: 8,
  },
  skillNode: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
  },
  levelOrb: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  levelOrbText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  skillContent: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  skillTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  xpTextWrap: {
    alignItems: "flex-end",
  },
  xpText: {
    ...mobileTheme.type.captionStrong,
  },
  xpTrack: {
    height: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    overflow: "hidden",
  },
  xpFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
  },
  subRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
  },
  lastActText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  streakWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  streakCount: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.warning,
  },
  xpGainBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
  },
  xpGainBtnText: {
    ...mobileTheme.type.captionStrong,
  },
  pressed: {
    opacity: 0.75,
  },
}));
