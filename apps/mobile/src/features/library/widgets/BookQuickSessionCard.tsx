import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type QuickSession = {
  id: string;
  title: string;
  duration: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

export function BookQuickSessionCard() {
  const [activeSession, setActiveSession] = useState<string | null>(null);

  const sessions: QuickSession[] = [
    {
      id: "1",
      title: "15 dk Hızlı Okuma",
      duration: "15 dk",
      description: "Kahve molası & kısa fasıl",
      icon: "timer-outline",
      color: mobileTheme.colors.success,
    },
    {
      id: "2",
      title: "30 dk Odaklı Seans",
      duration: "30 dk",
      description: "Günün ideal okuma hedefi",
      icon: "book-outline",
      color: mobileTheme.colors.primary,
    },
    {
      id: "3",
      title: "45 dk Derin Okuma",
      duration: "45 dk",
      description: "Akşam sessizliği & not alma",
      icon: "moon-outline",
      color: mobileTheme.colors.accent,
    },
  ];

  return (
    <Card style={styles.card}>
      {/* Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="time-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Okuma Sayacı / Seans</Text>
            <Text style={styles.cardSubtitle}>Zamanlayıcıyla odaklı okuma</Text>
          </View>
        </View>

        <Ionicons name="ellipsis-horizontal" size={18} color={mobileTheme.colors.textMuted} />
      </View>

      {/* Seans Listesi */}
      <View style={styles.sessionList}>
        {sessions.map(s => {
          const isSelected = activeSession === s.id;
          return (
            <Pressable
              key={s.id}
              style={[styles.sessionItem, isSelected && styles.sessionItemSelected]}
              onPress={() => setActiveSession(isSelected ? null : s.id)}
              accessibilityRole="button"
              accessibilityLabel={`${s.title} başlat`}
            >
              <View style={[styles.sessionIconWrap, { backgroundColor: `${s.color}18` }]}>
                <Ionicons name={s.icon} size={18} color={s.color} />
              </View>

              <View style={styles.sessionInfo}>
                <Text style={styles.sessionTitle}>{s.title}</Text>
                <Text style={styles.sessionDesc}>{s.description}</Text>
              </View>

              <View style={[styles.startBtn, isSelected && styles.startBtnActive]}>
                <Ionicons
                  name={isSelected ? "checkmark" : "play"}
                  size={14}
                  color={isSelected ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
                />
                <Text style={[styles.startBtnText, isSelected && styles.startBtnTextActive]}>
                  {isSelected ? "Seçildi" : "Başlat"}
                </Text>
              </View>
            </Pressable>
          );
        })}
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
  sessionList: {
    gap: 10,
  },
  sessionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
    gap: 12,
  },
  sessionItemSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: `${mobileTheme.colors.primary}0D`,
  },
  sessionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  sessionInfo: {
    flex: 1,
    gap: 2,
  },
  sessionTitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  sessionDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: `${mobileTheme.colors.primary}18`,
  },
  startBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  startBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  startBtnTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
}));
