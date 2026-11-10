import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CoursePeriodSlot } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { StudyActivityKind } from "./CourseFocusModal";

interface CourseLiveBannerProps {
  bannerSlot: CoursePeriodSlot | undefined;
  isLive: boolean;
  onStartFocus: (slot: CoursePeriodSlot) => void;
  onEditSlot: (slot: CoursePeriodSlot) => void;
  onOpenQuickStudy: (kind: StudyActivityKind, title: string, focusMin: number, breakMin: number) => void;
}

export function CourseLiveBanner({
  bannerSlot,
  isLive,
  onStartFocus,
  onEditSlot,
  onOpenQuickStudy,
}: CourseLiveBannerProps) {
  return (
    <View style={styles.wrap}>
      {bannerSlot ? (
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
              accessibilityLabel={bannerSlot.assignment ? "Dersi odak sayacıyla başlat" : "Ders ekle"}
              onPress={() => (bannerSlot.assignment ? onStartFocus(bannerSlot) : onEditSlot(bannerSlot))}
              style={styles.liveStartBtn}
            >
              <Ionicons
                name={bannerSlot.assignment ? "timer-outline" : "add-circle-outline"}
                size={16}
                color={mobileTheme.colors.onPrimary}
              />
              <Text style={styles.liveStartBtnText}>{bannerSlot.assignment ? "Sayacı Aç" : "Ders Ekle"}</Text>
            </Pressable>
          </View>
        </Card>
      ) : null}

      <Card style={styles.studyHubCard}>
        <View style={styles.studyHubHeader}>
          <View style={styles.studyHubIcon}>
            <Ionicons name="sync-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.studyHubTextCol}>
            <Text style={styles.studyHubTitle}>Çalış · Dinlen · Tekrar Başla</Text>
            <Text style={styles.studyHubSub}>Okul zili ritmini kitap okuma ve sınav çalışmasına taşı</Text>
          </View>
        </View>

        <View style={styles.studyQuickRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kitap okuma Pomodoro oturumu başlat"
            onPress={() => onOpenQuickStudy("book", "Kitap Okuma Seansı", 25, 5)}
            style={styles.studyQuickCard}
          >
            <Ionicons name="book-outline" size={18} color={mobileTheme.colors.primary} />
            <Text style={styles.studyQuickTitle}>Kitap Okuma</Text>
            <Text style={styles.studyQuickBadge}>25 dk oku + 5 dk dinlen</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sınav çalışma oturumu başlat"
            onPress={() => onOpenQuickStudy("exam", "Sınav & Deneme Oturumu", 50, 10)}
            style={styles.studyQuickCard}
          >
            <Ionicons name="create-outline" size={18} color={mobileTheme.colors.accent} />
            <Text style={styles.studyQuickTitle}>Sınav Çalışma</Text>
            <Text style={styles.studyQuickBadge}>50 dk soru + 10 dk mola</Text>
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
  studyHubCard: { padding: 14, gap: 12 },
  studyHubHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  studyHubIcon: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  studyHubTextCol: { flex: 1, gap: 2 },
  studyHubTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  studyHubSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  studyQuickRow: { flexDirection: "row", gap: 10 },
  studyQuickCard: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  studyQuickTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  studyQuickBadge: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
}));
