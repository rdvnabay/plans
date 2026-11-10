import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";

export interface TodayHourlyBlockRescheduleSheetProps {
  visible: boolean;
  title: string;
  timeRangeText: string;
  durationMinutes: number;
  area?: string;
  onClose: () => void;
  onShift: (minutes: number) => void;
  onSnapToNow: () => void;
  onMoveToTomorrow: () => void;
  onEdit: () => void;
}

const SHIFT_OPTIONS = [
  { label: "+15 dk", minutes: 15 },
  { label: "+30 dk", minutes: 30 },
  { label: "+45 dk", minutes: 45 },
  { label: "+1 sa", minutes: 60 },
] as const;

/**
 * Saatlik akış çizelgesi blokları için hızlı yeniden planlama ve saat öteleme çekmecesi.
 * Tek dokunuşla +15/+30/+60 dk öteleme, şimdiye çekme veya yarına taşıma sunar.
 */
export function TodayHourlyBlockRescheduleSheet({
  visible,
  title,
  timeRangeText,
  durationMinutes,
  area,
  onClose,
  onShift,
  onSnapToNow,
  onMoveToTomorrow,
  onEdit,
}: TodayHourlyBlockRescheduleSheetProps) {
  if (!visible) return null;

  return (
    <Sheet visible={visible} title="Planı Yeniden Düzenle" onClose={onClose}>
      <View style={styles.container}>
        {/* Plan Bilgi Özeti */}
        <View style={styles.blockInfoCard}>
          <Text style={styles.blockTitle} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.metaRow}>
            {area ? (
              <View style={styles.metaBadge}>
                <Text style={styles.metaBadgeText}>{area}</Text>
              </View>
            ) : null}
            <View style={styles.timeBadge}>
              <Ionicons name="time-outline" size={13} color={mobileTheme.colors.primary} />
              <Text style={styles.timeBadgeText}>
                {timeRangeText} ({durationMinutes} dk)
              </Text>
            </View>
          </View>
        </View>

        {/* Hızlı Öteleme Butonları */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saati Ötele</Text>
          <Text style={styles.sectionDesc}>Başlangıç ve bitiş saatini aynı oranda ileri kaydırır.</Text>
          <View style={styles.shiftsGrid}>
            {SHIFT_OPTIONS.map(opt => (
              <Pressable
                key={opt.minutes}
                accessibilityRole="button"
                accessibilityLabel={`Planı ${opt.label} ileri ötele`}
                onPress={() => {
                  onClose();
                  onShift(opt.minutes);
                }}
                style={({ pressed }) => [styles.shiftBtn, pressed && styles.pressed]}
              >
                <Ionicons name="play-forward-outline" size={14} color={mobileTheme.colors.primary} />
                <Text style={styles.shiftBtnText}>{opt.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Eylem Listesi */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Eylemler</Text>

          <View style={styles.actionsList}>
            {/* Şimdi Başlat / Şimdiye Çek */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Planı şimdiye al ve başlat"
              onPress={() => {
                onClose();
                onSnapToNow();
              }}
              style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="play-circle-outline" size={20} color={mobileTheme.colors.primary} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionLabel}>Şimdiye Al</Text>
                <Text style={styles.actionSubtext}>Başlangıcı şu anki saate taşır</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>

            {/* Yarına Taşı */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Planı yarına taşı"
              onPress={() => {
                onClose();
                onMoveToTomorrow();
              }}
              style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="arrow-forward-circle-outline" size={20} color={mobileTheme.colors.primary} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionLabel}>Yarına Taşı</Text>
                <Text style={styles.actionSubtext}>Bugünden kaldırıp yarına aktarır</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>

            {/* Detaylı Düzenle */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Plan detaylarını düzenle"
              onPress={() => {
                onClose();
                onEdit();
              }}
              style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="create-outline" size={20} color={mobileTheme.colors.textSecondary} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionLabel}>Detaylı Düzenle</Text>
                <Text style={styles.actionSubtext}>Başlık, süre veya hedefi değiştir</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>
          </View>
        </View>
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.sm,
  },
  blockInfoCard: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  blockTitle: {
    ...mobileTheme.type.heading,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  metaBadge: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  metaBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  timeBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  section: {
    gap: 6,
  },
  sectionTitle: {
    ...mobileTheme.type.label,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sectionDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    marginBottom: 4,
  },
  shiftsGrid: {
    flexDirection: "row",
    gap: 8,
  },
  shiftBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    borderRadius: mobileTheme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 6,
  },
  shiftBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  actionsList: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: 10,
    gap: mobileTheme.spacing.sm,
    borderBottomWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionIconBox: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  actionContent: {
    flex: 1,
  },
  actionLabel: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  actionSubtext: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  pressed: {
    opacity: 0.75,
    backgroundColor: mobileTheme.colors.surface,
  },
}));
