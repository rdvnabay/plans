import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { UpsertPrayerTrackingPayload } from "@personalhub/api-client";
import { fardKeys, prayerKeys, prayers, type PrayerKey } from "@/features/islam/api";
import { mobileTheme, themedStyles } from "@/theme";

export type PrayerDayZenSectionProps = {
  day: UpsertPrayerTrackingPayload;
  canEdit: boolean;
  onToggle: (key: PrayerKey) => void;
};

/**
 * Zen Namaz Takip Bölümü (Seçili Gün)
 * Günün namaz dengesi ilerleme çubuğu, dairesel rekat doluluk halkaları
 * ve ergonomik yüzen parça hapları içerir.
 */
export function PrayerDayZenSection({ day, canEdit, onToggle }: PrayerDayZenSectionProps) {
  const totalCompleted = prayerKeys.filter(k => day[k]).length;
  const progressRatio = totalCompleted / prayerKeys.length;

  return (
    <View style={styles.container}>
      {/* Günün Genel Namaz Dengesi Barı */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Günün Namaz Dengesi</Text>
          <Text style={styles.progressScore}>
            {totalCompleted}/{prayerKeys.length} parça
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.round(progressRatio * 100)}%` }]} />
        </View>
      </View>

      {/* Vakit Kartları */}
      {prayers.map((prayer, index) => {
        const fardKey = fardKeys[index]!;
        const isFardDone = day[fardKey];
        const doneCount = prayer.parts.filter(p => day[p.key]).length;
        const allDone = doneCount === prayer.parts.length;

        return (
          <View key={prayer.title} style={[styles.zenCard, allDone && styles.zenCardDone]}>
            <View style={styles.zenTop}>
              <View style={styles.zenLeft}>
                {/* Dairesel Sayaç Halkası */}
                <View style={[styles.ring, isFardDone && styles.ringFardDone, allDone && styles.ringAllDone]}>
                  <Text style={[styles.ringText, allDone && styles.ringTextAllDone]}>
                    {doneCount}/{prayer.parts.length}
                  </Text>
                </View>
                <View>
                  <Text style={styles.prayerTitle}>{prayer.title}</Text>
                  <Text style={styles.prayerSubtitle}>
                    {allDone
                      ? "Tümü eda edildi"
                      : isFardDone
                        ? "Farz kılındı"
                        : "Henüz kılınmadı"}
                  </Text>
                </View>
              </View>

              {allDone && (
                <View style={styles.peaceBadge}>
                  <Ionicons name="sparkles" size={12} color={mobileTheme.colors.primaryDeep} />
                  <Text style={styles.peaceText}>Tam</Text>
                </View>
              )}
            </View>

            {/* Parçalar */}
            <View style={styles.zenPillsRow}>
              {prayer.parts.map(part => {
                const done = day[part.key];
                const isFard = fardKeys.includes(part.key);

                return (
                  <Pressable
                    key={part.key}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done, disabled: !canEdit }}
                    accessibilityLabel={`${prayer.title} ${part.label}`}
                    disabled={!canEdit}
                    onPress={() => onToggle(part.key)}
                    style={({ pressed }) => [
                      styles.zenPill,
                      isFard && styles.zenPillFard,
                      done && (isFard ? styles.zenPillFardDone : styles.zenPillDone),
                      pressed && canEdit && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name={done ? "checkmark-circle-outline" : "radio-button-off-outline"}
                      size={14}
                      color={
                        done
                          ? isFard
                            ? mobileTheme.colors.onPrimary
                            : mobileTheme.colors.primaryDeep
                          : mobileTheme.colors.textMuted
                      }
                    />
                    <Text
                      style={[
                        styles.zenPillText,
                        isFard && styles.zenPillFardText,
                        done && (isFard ? styles.zenPillFardTextDone : styles.zenPillTextDone),
                      ]}
                    >
                      {part.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 10,
    paddingTop: 6,
  },
  progressContainer: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressTitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  progressScore: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderRadius: 3,
  },
  zenCard: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  zenCardDone: {
    borderColor: mobileTheme.colors.accentSoft,
  },
  zenTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  zenLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  ring: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  ringFardDone: {
    borderColor: mobileTheme.colors.accentSoft,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  ringAllDone: {
    borderColor: mobileTheme.colors.primaryDeep,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  ringText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  ringTextAllDone: {
    color: mobileTheme.colors.onPrimary,
  },
  prayerTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  prayerSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  peaceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  peaceText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  zenPillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  zenPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: mobileTheme.touchTarget.min,
  },
  zenPillFard: {
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primaryDeep,
  },
  zenPillDone: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderColor: mobileTheme.colors.accentSoft,
  },
  zenPillFardDone: {
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderColor: mobileTheme.colors.primaryDeep,
  },
  zenPillText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  zenPillFardText: {
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  zenPillTextDone: {
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "600",
  },
  zenPillFardTextDone: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
}));
