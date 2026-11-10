import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CoursePeriodSlot } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

interface CourseLiveBannerProps {
  bannerSlot: CoursePeriodSlot | undefined;
  isLive: boolean;
  onEditSlot: (slot: CoursePeriodSlot) => void;
}

export function CourseLiveBanner({ bannerSlot, isLive, onEditSlot }: CourseLiveBannerProps) {
  if (!bannerSlot) return null;

  return (
    <View style={styles.wrap}>
      <Card style={styles.liveBannerCard}>
        <View style={styles.liveTopRow}>
          <View style={styles.livePill}>
            <View style={styles.livePulseDot} />
            <Text style={styles.livePillText}>
              {isLive
                ? `ŞU ANKİ DERS · ${bannerSlot.periodIndex}. DERS`
                : `SEÇİLİ GÜN · ${bannerSlot.periodIndex}. DERS`}
            </Text>
          </View>
          <Text style={styles.liveClockText}>
            {bannerSlot.startTime} - {bannerSlot.endTime}
          </Text>
        </View>

        <View style={styles.liveMainRow}>
          <View style={styles.liveTextCol}>
            <Text style={styles.liveCourseTitle}>{bannerSlot.assignment?.courseName ?? "Ders Henüz Atanmadı"}</Text>
            <Text style={styles.liveCourseSub}>
              {bannerSlot.assignment
                ? `${bannerSlot.assignment.room ?? "Derslik belirtilmedi"} · Sonrasında ${
                    bannerSlot.breakDurationMinutes
                  } dk ${bannerSlot.isLunchBreakAfter ? "öğle arası" : "teneffüs"}`
                : "Aşağıdaki çizelgeden bu saate ders ekleyebilirsin"}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={bannerSlot.assignment ? "Dersi düzenle" : "Ders ekle"}
            onPress={() => onEditSlot(bannerSlot)}
            style={styles.liveStartBtn}
          >
            <Ionicons
              name={bannerSlot.assignment ? "create-outline" : "add-circle-outline"}
              size={16}
              color={mobileTheme.colors.onPrimary}
            />
            <Text style={styles.liveStartBtnText}>{bannerSlot.assignment ? "Düzenle" : "Ders Ekle"}</Text>
          </Pressable>
        </View>
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  wrap: { gap: 12 },
  liveBannerCard: {
    padding: 14,
    gap: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  liveTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  livePulseDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: mobileTheme.colors.primary },
  livePillText: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.primary },
  liveClockText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  liveMainRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  liveTextCol: { flex: 1, gap: 2 },
  liveCourseTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  liveCourseSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  liveStartBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primary,
  },
  liveStartBtnText: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.onPrimary },
}));
