import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { SportSessionDto } from "@personalhub/api-client";
import { formatDuration, toDateKey } from "@personalhub/shared";
import { iconFor } from "@/features/sports/branches";
import { dayTotalsByBranch, formatKm, type QuickTemplate } from "@/features/sports/sportsStats";
import { mobileTheme, themedStyles } from "@/theme";

type SportRecordHubProps = {
  recentSessions: SportSessionDto[];
  onSelectTemplate: (template: QuickTemplate) => void;
  onCustomLog: () => void;
  onRepeatSession: (session: SportSessionDto) => void;
};

type Mode = "quick" | "custom";

const templates: {
  title: string;
  branch: string;
  durationMinutes: number;
  distanceKm: number | null;
  hint: string;
}[] = [
  {
    title: "Açık Hava Koşusu",
    branch: "Koşu",
    durationMinutes: 30,
    distanceKm: 5,
    hint: "5 km tempo",
  },
  {
    title: "Fitness & Ağırlık",
    branch: "Fitness / Ağırlık",
    durationMinutes: 45,
    distanceKm: null,
    hint: "Kuvvet antrenmanı",
  },
  {
    title: "Tempolu Yürüyüş",
    branch: "Yürüyüş",
    durationMinutes: 30,
    distanceKm: 3,
    hint: "3 km yürüyüş",
  },
  {
    title: "Bisiklet Turu",
    branch: "Bisiklet",
    durationMinutes: 40,
    distanceKm: 12,
    hint: "12 km kardiyo",
  },
  {
    title: "Yüzme",
    branch: "Yüzme",
    durationMinutes: 30,
    distanceKm: 1,
    hint: "1000m serbest",
  },
  {
    title: "Yoga / Esneme",
    branch: "Yoga / Esneme",
    durationMinutes: 20,
    distanceKm: null,
    hint: "Esneme & toparlanma",
  },
  {
    title: "İp Atlama",
    branch: "İp Atlama",
    durationMinutes: 15,
    distanceKm: null,
    hint: "Hızlı HIIT",
  },
  {
    title: "Futbol & Takım",
    branch: "Futbol",
    durationMinutes: 60,
    distanceKm: null,
    hint: "Maç / antrenman",
  },
];

const allBranches = [
  "Koşu",
  "Yürüyüş",
  "Fitness / Ağırlık",
  "Bisiklet",
  "Yüzme",
  "Yoga / Esneme",
  "İp Atlama",
  "Dövüş Sanatları",
  "Basketbol",
  "Futbol",
];

export function SportRecordHub({
  recentSessions,
  onSelectTemplate,
  onCustomLog,
  onRepeatSession,
}: SportRecordHubProps) {
  const [mode, setMode] = useState<Mode>("quick");
  const todayKey = toDateKey(new Date());

  const todayTotals = useMemo(() => dayTotalsByBranch(recentSessions, todayKey), [recentSessions, todayKey]);

  return (
    <View style={styles.root}>
      {/* 1. Üst Mod Seçimi: Hızlı Başlat vs. Serbest Kayıt */}
      <View style={styles.modeTabs}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === "quick" }}
          onPress={() => setMode("quick")}
          style={[styles.modeTab, mode === "quick" && styles.modeTabActive]}
        >
          <Ionicons
            name={mode === "quick" ? "flash" : "flash-outline"}
            size={18}
            color={mode === "quick" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
          />
          <Text style={[styles.modeTabText, mode === "quick" && styles.modeTabTextActive]}>Hızlı Başlat</Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === "custom" }}
          onPress={() => setMode("custom")}
          style={[styles.modeTab, mode === "custom" && styles.modeTabActive]}
        >
          <Ionicons
            name={mode === "custom" ? "create" : "create-outline"}
            size={18}
            color={mode === "custom" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
          />
          <Text style={[styles.modeTabText, mode === "custom" && styles.modeTabTextActive]}>Özel Kayıt</Text>
        </Pressable>
      </View>

      {/* 2. Varsa Bugün Yapılan Antrenmanlara Hızlı Süre Ekleme */}
      {todayTotals.length > 0 ? (
        <View style={styles.todayBlock}>
          <View style={styles.sectionHeader}>
            <Ionicons name="time" size={14} color={mobileTheme.colors.accent} />
            <Text style={styles.sectionTitle}>Bugün Yaptıkların (Süre Ekle)</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.todayRow}>
            {todayTotals.map(item => (
              <Pressable
                key={item.branch}
                accessibilityRole="button"
                accessibilityLabel={`${item.branch} için süre ekle`}
                onPress={() => onRepeatSession(item.lastSession)}
                style={({ pressed }) => [styles.todayChip, pressed && styles.pressed]}
              >
                <View style={styles.todayChipIcon}>
                  <Ionicons name={iconFor(item.branch)} size={18} color={mobileTheme.colors.primary} />
                </View>
                <View style={styles.todayChipCopy}>
                  <Text numberOfLines={1} style={styles.todayChipBranch}>
                    {item.branch}
                  </Text>
                  <Text numberOfLines={1} style={styles.todayChipMinutes}>
                    {formatDuration(item.minutes)} {item.distanceKm > 0 ? `· ${formatKm(item.distanceKm)}` : ""}
                  </Text>
                </View>
                <Ionicons name="add-circle" size={18} color={mobileTheme.colors.primary} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {mode === "quick" ? (
        <View style={styles.templateSection}>
          <Text style={styles.heading}>Hazır Şablonlar</Text>
          <View style={styles.templateGrid}>
            {templates.map(tpl => (
              <Pressable
                key={tpl.title}
                accessibilityRole="button"
                accessibilityLabel={`${tpl.title}, ${tpl.durationMinutes} dakika`}
                onPress={() =>
                  onSelectTemplate({
                    branch: tpl.branch,
                    durationMinutes: tpl.durationMinutes,
                    distanceKm: tpl.distanceKm,
                  })
                }
                style={({ pressed }) => [styles.templateCard, pressed && styles.pressed]}
              >
                <View style={styles.templateHeader}>
                  <View style={styles.templateIconWrap}>
                    <Ionicons name={iconFor(tpl.branch)} size={22} color={mobileTheme.colors.primary} />
                  </View>
                  <Text style={styles.templateDuration}>{tpl.durationMinutes} dk</Text>
                </View>
                <Text numberOfLines={1} style={styles.templateTitle}>
                  {tpl.title}
                </Text>
                <Text numberOfLines={1} style={styles.templateHint}>
                  {tpl.hint}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.customSection}>
          <Text style={styles.heading}>Branş Seç ve Başla</Text>
          <View style={styles.branchesList}>
            {allBranches.map(branchName => (
              <Pressable
                key={branchName}
                accessibilityRole="button"
                accessibilityLabel={`${branchName} antrenmanı başlat`}
                onPress={() =>
                  onSelectTemplate({
                    branch: branchName,
                    durationMinutes: 30,
                    distanceKm: null,
                  })
                }
                style={({ pressed }) => [styles.branchRow, pressed && styles.pressed]}
              >
                <View style={styles.branchIconBox}>
                  <Ionicons name={iconFor(branchName)} size={20} color={mobileTheme.colors.text} />
                </View>
                <Text style={styles.branchTitle}>{branchName}</Text>
                <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Boş form aç"
            onPress={onCustomLog}
            style={({ pressed }) => [styles.fullCustomBtn, pressed && styles.pressed]}
          >
            <Ionicons name="create-outline" size={18} color={mobileTheme.colors.primary} />
            <Text style={styles.fullCustomBtnText}>Serbest Antrenman Formu Aç</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: 16 },
  modeTabs: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
  },
  modeTabActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  modeTabText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 13,
  },
  modeTabTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  todayBlock: { gap: 8 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  sectionTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted, fontSize: 12 },
  todayRow: { gap: 8, paddingVertical: 2 },
  todayChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minWidth: 140,
  },
  todayChipIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  todayChipCopy: { flex: 1, gap: 1 },
  todayChipBranch: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontSize: 13 },
  todayChipMinutes: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary, fontSize: 11 },
  heading: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted, fontSize: 12 },
  templateSection: { gap: 10 },
  templateGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  templateCard: {
    width: "48%",
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  templateHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  templateIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  templateDuration: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    fontSize: 11,
  },
  templateTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontSize: 13 },
  templateHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontSize: 11 },
  customSection: { gap: 10 },
  branchesList: { gap: 6 },
  branchRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  branchIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  branchTitle: { flex: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontSize: 14 },
  fullCustomBtn: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
    borderStyle: "dashed",
    backgroundColor: mobileTheme.colors.surface,
  },
  fullCustomBtnText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.primary, fontSize: 13 },
  pressed: { opacity: 0.7 },
}));
