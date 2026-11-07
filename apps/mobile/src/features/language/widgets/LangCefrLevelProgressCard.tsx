import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SkillProgress = {
  key: string;
  name: string;
  percent: number;
  icon: keyof typeof Ionicons.glyphMap;
};

const SKILLS: SkillProgress[] = [
  { key: "reading", name: "Okuma", percent: 80, icon: "book-outline" },
  { key: "listening", name: "Dinleme", percent: 75, icon: "headset-outline" },
  { key: "writing", name: "Yazma", percent: 62, icon: "create-outline" },
  { key: "speaking", name: "Konuşma", percent: 55, icon: "mic-outline" },
];

/**
 * CEFR dil seviyesi ilerlemesi ve 4 temel beceri dengesi kartı.
 */
export function LangCefrLevelProgressCard() {
  const overallPercent = 68;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Mevcut Seviye */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="ribbon-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>CEFR Seviye Seyri</Text>
            <Text style={styles.cardSubtitle}>Avrupa Ortak Dil Çerçevesi</Text>
          </View>
        </View>

        <View style={styles.levelBadge}>
          <Text style={styles.currentLevel}>B1</Text>
          <Ionicons name="arrow-forward" size={10} color={mobileTheme.colors.textMuted} />
          <Text style={styles.nextLevel}>B2</Text>
        </View>
      </View>

      {/* Genel İlerleme Çubuğu */}
      <View style={styles.overallSection}>
        <View style={styles.overallLabels}>
          <Text style={styles.overallTitle}>B2 Yolculuğu</Text>
          <Text style={styles.overallPercentText}>%{overallPercent}</Text>
        </View>
        <View style={styles.overallTrack}>
          <View style={[styles.overallFill, { width: `${overallPercent}%` }]} />
        </View>
      </View>

      {/* 4 Beceri Dağılım Çubukları */}
      <View style={styles.skillsGrid}>
        {SKILLS.map(skill => (
          <View key={skill.key} style={styles.skillRow}>
            <View style={styles.skillHeader}>
              <View style={styles.skillTitleGroup}>
                <Ionicons name={skill.icon} size={13} color={mobileTheme.colors.textMuted} />
                <Text style={styles.skillName}>{skill.name}</Text>
              </View>
              <Text style={styles.skillPercent}>%{skill.percent}</Text>
            </View>
            <View style={styles.skillTrack}>
              <View
                style={[
                  styles.skillFill,
                  { width: `${skill.percent}%` },
                  skill.percent < 60 && styles.skillFillWarning,
                ]}
              />
            </View>
          </View>
        ))}
      </View>

      {/* Alt Bilgi & Hedef */}
      <View style={styles.footerRow}>
        <View style={styles.tipBox}>
          <Ionicons name="bulb-outline" size={14} color={mobileTheme.colors.accent} />
          <Text style={styles.tipText}>
            En çok <Text style={styles.tipBold}>Konuşma</Text> pratiğine ihtiyacın var (B2 için ~16 saat kaldı).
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
  overallSection: {
    gap: 6,
  },
  overallLabels: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  overallTitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  overallPercentText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  overallTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  overallFill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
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
    backgroundColor: mobileTheme.colors.success,
  },
  skillFillWarning: {
    backgroundColor: mobileTheme.colors.accent,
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
  tipBold: {
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
}));
