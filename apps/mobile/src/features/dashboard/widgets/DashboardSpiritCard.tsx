import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

const PRAYER_TIMES = [
  { key: "imsak", label: "İmsak", time: "05:48", done: true },
  { key: "ogle", label: "Öğle", time: "12:54", done: true },
  { key: "ikindi", label: "İkindi", time: "15:42", done: false, isCurrent: true },
  { key: "aksam", label: "Akşam", time: "18:05", done: false },
  { key: "yatsi", label: "Yatsı", time: "19:25", done: false },
];

export function DashboardSpiritCard() {
  const [ikindiDone, setIkindiDone] = useState(false);

  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="İslami gelişim detayına git"
        onPress={() => router.push("/islam")}
        style={({ pressed }) => [styles.mainPressable, pressed && styles.pressed]}
      >
        {/* Üst Kısım: İkon, Başlık ve Hatim Durumu */}
        <View style={styles.headerRow}>
          <View style={styles.titleWrap}>
            <View style={styles.iconCircle}>
              <Ionicons name="moon-outline" size={18} color={mobileTheme.colors.primary} />
            </View>
            <View>
              <Text style={styles.title}>İslami Gelişim</Text>
              <Text style={styles.subtitle}>Ruhun dinginliği ve manevi ritim</Text>
            </View>
          </View>

          <View style={styles.hatimPill}>
            <Ionicons name="book-outline" size={12} color={mobileTheme.colors.primary} />
            <Text style={styles.hatimPillText}>Hatim %8 · 48. sf</Text>
          </View>
        </View>

        {/* 5 Vakit Namaz Şeridi (Prayer Timeline) */}
        <View style={styles.timelineContainer}>
          <View style={styles.timelineRow}>
            {PRAYER_TIMES.map(prayer => {
              const isChecked = prayer.key === "ikindi" ? ikindiDone : prayer.done;
              const isCurrent = prayer.isCurrent;

              return (
                <View key={prayer.key} style={styles.prayerItem}>
                  <View
                    style={[
                      styles.dotCircle,
                      isChecked && styles.dotCircleDone,
                      isCurrent && !isChecked && styles.dotCircleCurrent,
                    ]}
                  >
                    <Ionicons
                      name={isChecked ? "checkmark" : isCurrent ? "time" : "ellipse"}
                      size={10}
                      color={
                        isChecked
                          ? mobileTheme.colors.onPrimary
                          : isCurrent
                            ? mobileTheme.colors.primary
                            : mobileTheme.colors.textMuted
                      }
                    />
                  </View>
                  <Text style={[styles.prayerLabel, isCurrent && styles.prayerLabelCurrent]}>{prayer.label}</Text>
                  <Text style={styles.prayerTime}>{prayer.time}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </Pressable>

      {/* Alt Mikro Eylem Çubuğu */}
      <View style={styles.footerRow}>
        <View style={styles.nextInfo}>
          <Text style={styles.nextInfoText}>
            {ikindiDone ? "Sıradaki: Akşam Namazı (18:05)" : "Sıradaki: İkindi Vakti İçindesin"}
          </Text>
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: ikindiDone }}
          accessibilityLabel="İkindi namazını kılındı olarak işaretle"
          onPress={() => setIkindiDone(prev => !prev)}
          style={({ pressed }) => [
            styles.actionButton,
            ikindiDone && styles.actionButtonDone,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={ikindiDone ? "checkmark-circle" : "add-circle-outline"}
            size={16}
            color={ikindiDone ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
          />
          <Text style={[styles.actionButtonText, ikindiDone && styles.actionButtonTextDone]}>
            {ikindiDone ? "İkindi Kılındı" : "İkindi'yi Kıldım"}
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  mainPressable: {
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  subtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  hatimPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  hatimPillText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  timelineContainer: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  prayerItem: {
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  dotCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  dotCircleDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  dotCircleCurrent: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
  },
  prayerLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  prayerLabelCurrent: {
    color: mobileTheme.colors.primary,
    fontWeight: "800",
  },
  prayerTime: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
  },
  nextInfo: {
    flex: 1,
  },
  nextInfoText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "600",
  },
  actionButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionButtonDone: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  actionButtonText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  actionButtonTextDone: {
    color: mobileTheme.colors.onPrimary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
