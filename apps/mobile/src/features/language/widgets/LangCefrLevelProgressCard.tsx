import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { LanguageProfileDto } from "@personalhub/api-client";
import { Card } from "@/components/ui/Card";
import { SKILLS, type Practice } from "@/features/language/practice";
import { mobileTheme, themedStyles } from "@/theme";

type LangCefrLevelProgressCardProps = {
  profile?: LanguageProfileDto;
  practices?: readonly Practice[];
};

/**
 * CEFR dil seviyesi ve 4 temel beceri dağılımı kartı (gerçek API verisiyle).
 */
export function LangCefrLevelProgressCard({ profile, practices = [] }: LangCefrLevelProgressCardProps) {
  const currentLevel = profile?.currentLevel || "A1";
  const targetLevel = "Hedef (API desteği yok)";

  const totals = practices.reduce(
    (acc, p) => {
      acc[p.skill] += p.minutes;
      return acc;
    },
    { reading: 0, writing: 0, listening: 0, speaking: 0 }
  );
  const totalMinutes = Object.values(totals).reduce((sum, v) => sum + v, 0);

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="ribbon-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>CEFR Seviye & Beceri Dağılımı</Text>
            <Text style={styles.cardSubtitle}>Toplam pratik payları</Text>
          </View>
        </View>

        <View style={styles.levelBadge}>
          <Text style={styles.currentLevel}>{currentLevel}</Text>
          <Ionicons name="arrow-forward" size={10} color={mobileTheme.colors.textMuted} />
          <Text style={styles.nextLevel}>{targetLevel}</Text>
        </View>
      </View>

      <View style={styles.skillsGrid}>
        {SKILLS.map(skill => {
          const mins = totals[skill.key];
          const percent = totalMinutes > 0 ? Math.round((mins / totalMinutes) * 100) : 0;
          return (
            <View key={skill.key} style={styles.skillRow}>
              <View style={styles.skillHeader}>
                <View style={styles.skillTitleGroup}>
                  <Ionicons name={skill.icon} size={13} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.skillName}>{skill.label}</Text>
                </View>
                <Text style={styles.skillPercent}>
                  {mins} dk (%{percent})
                </Text>
              </View>
              <View style={styles.skillTrack}>
                <View style={[styles.skillFill, { width: `${percent}%` }]} />
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.footerRow}>
        <View style={styles.tipBox}>
          <Ionicons name="warning-outline" size={14} color={mobileTheme.colors.warning} />
          <Text style={styles.tipText}>
            Otomatik CEFR seviye ilerleme yüzdesi henüz sunucu (API) verisiyle beslenmiyor.
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  currentLevel: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  nextLevel: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  skillsGrid: {
    gap: 8,
  },
  skillRow: {
    gap: 4,
  },
  skillHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  skillTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  skillName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.text,
  },
  skillPercent: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  skillTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  skillFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  footerRow: {
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  tipBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tipText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    flex: 1,
  },
}));
