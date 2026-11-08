import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DhikrOption = {
  arabic: string;
  turkish: string;
  meaning: string;
  target: number;
};

export function IslamTasbihCounterCard() {
  const dhikrs: DhikrOption[] = [
    {
      arabic: "سُبْحَانَ اللَّهِ",
      turkish: "Sübhânallâh",
      meaning: "Allah her türlü eksiklikten münezzehtir",
      target: 33,
    },
    {
      arabic: "الْحَمْدُ لِلَّهِ",
      turkish: "Elhamdülillâh",
      meaning: "Hamd ve övgü yalnızca Allah'a aittir",
      target: 33,
    },
    { arabic: "اللَّهُ أَكْبَرُ", turkish: "Allâhuekber", meaning: "Allah en büyüktür", target: 33 },
  ];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [count, setCount] = useState(24);

  const activeDhikr = dhikrs[selectedIdx]!;

  const handleTap = () => {
    setCount(prev => (prev >= activeDhikr.target ? 1 : prev + 1));
  };

  const handleReset = () => {
    setCount(0);
  };

  const percent = Math.min(Math.round((count / activeDhikr.target) * 100), 100);

  return (
    <Card style={styles.card}>
      {/* Üst Kısım: Zikir Seçimi */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="finger-print-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Dijital Tesbih & Zikir</Text>
            <Text style={styles.cardSubtitle}>Namaz tesbihatı ve zikirler</Text>
          </View>
        </View>

        <Pressable
          style={styles.resetBtn}
          onPress={handleReset}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Sayacı sıfırla"
        >
          <Ionicons name="refresh" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.resetText}>Sıfırla</Text>
        </Pressable>
      </View>

      {/* Zikir Seçim Hapları */}
      <View style={styles.dhikrPillsRow}>
        {dhikrs.map((d, idx) => (
          <Pressable
            key={d.turkish}
            style={[styles.dhikrPill, selectedIdx === idx && styles.dhikrPillActive]}
            onPress={() => {
              setSelectedIdx(idx);
              setCount(0);
            }}
            accessibilityRole="button"
            accessibilityLabel={`${d.turkish} seç`}
          >
            <Text style={[styles.dhikrPillText, selectedIdx === idx && styles.dhikrPillTextActive]}>{d.turkish}</Text>
          </Pressable>
        ))}
      </View>

      {/* Büyük Zikir & Sayaç Dokunma Alanı */}
      <Pressable
        style={styles.counterBox}
        onPress={handleTap}
        accessibilityRole="button"
        accessibilityLabel={`${activeDhikr.turkish} zikrini say, şu anki sayı ${count}`}
      >
        <Text style={styles.arabicText}>{activeDhikr.arabic}</Text>
        <Text style={styles.meaningText}>{activeDhikr.meaning}</Text>

        <View style={styles.countCircle}>
          <Text style={styles.countNumber}>{count}</Text>
          <Text style={styles.targetNumber}>/ {activeDhikr.target}</Text>
        </View>

        <Text style={styles.tapHintText}>Artırmak için dokunun</Text>
      </Pressable>

      {/* Mini İlerleme */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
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
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  resetText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  dhikrPillsRow: {
    flexDirection: "row",
    gap: 6,
  },
  dhikrPill: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
  },
  dhikrPillActive: {
    backgroundColor: `${mobileTheme.colors.primary}18`,
    borderColor: mobileTheme.colors.primary,
  },
  dhikrPillText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  dhikrPillTextActive: {
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  counterBox: {
    alignItems: "center",
    paddingVertical: 20,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  arabicText: {
    fontSize: 24,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    letterSpacing: 1,
  },
  meaningText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 16,
  },
  countCircle: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 8,
  },
  countNumber: {
    fontSize: 44,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    letterSpacing: -1,
    fontVariant: ["tabular-nums"],
  },
  targetNumber: {
    fontSize: 18,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  tapHintText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 4,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
}));
