import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { mobileTheme, themedStyles } from "@/theme";

const DURATION_OPTIONS = [15, 30, 45, 60] as const;
const SHIFT_OPTIONS = [
  { label: "−15 dk", minutes: -15 },
  { label: "+15 dk", minutes: 15 },
  { label: "+30 dk", minutes: 30 },
  { label: "+1 sa", minutes: 60 },
] as const;

type RepeatOption = "none" | "daily" | "weekdays";

function formatTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60).toString().padStart(2, "0");
  const minutes = (normalized % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} dakika`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} sa ${remainder} dk` : `${hours} saat`;
}

/**
 * Plan düzenleme laboratuvarı.
 * Bu ekran yalnızca örnek veri ve yerel state kullanır; gerçek plan kayıtlarını değiştirmez.
 */
export default function Test2Screen() {
  const [title, setTitle] = useState("Matematik soru çözümü");
  const [duration, setDuration] = useState(60);
  const [startMinutes, setStartMinutes] = useState(10 * 60);
  const [goal, setGoal] = useState("30");
  const [repeat, setRepeat] = useState<RepeatOption>("weekdays");
  const [area, setArea] = useState("Sınav");
  const [editScope, setEditScope] = useState<"day" | "series">("series");
  const [isTomorrow, setIsTomorrow] = useState(false);
  const [saved, setSaved] = useState(false);

  const endMinutes = useMemo(() => startMinutes + duration, [startMinutes, duration]);
  const goalValue = Number.parseInt(goal, 10);
  const validGoal = Number.isFinite(goalValue) && goalValue > 0;

  const shiftTime = (minutes: number) => {
    setStartMinutes(current => current + minutes);
    setSaved(false);
  };

  const updateDuration = (value: number) => {
    setDuration(value);
    setSaved(false);
  };

  const updateTitle = (value: string) => {
    setTitle(value);
    setSaved(false);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>TASARIM LABORATUVARI</Text>
          <Text style={styles.screenTitle}>Planı düzenle</Text>
          <Text style={styles.screenSubtitle}>
            Plan bilgilerini ve zamanlamanı tek bir yerden yönet.
          </Text>
        </View>
        <View style={styles.prototypeBadge}>
          <Ionicons name="flask-outline" size={13} color={mobileTheme.colors.primary} />
          <Text style={styles.prototypeBadgeText}>Prototip</Text>
        </View>
      </View>

      <View style={styles.previewCard}>
        <View style={styles.previewTopRow}>
          <View style={styles.areaBadge}>
            <Ionicons name={area === "Kitap" ? "book-outline" : area === "Spor" ? "fitness-outline" : area === "Dil" ? "language-outline" : area === "Genel" ? "apps-outline" : "school-outline"} size={14} color={mobileTheme.colors.primary} />
            <Text style={styles.areaBadgeText}>{area}</Text>
          </View>
          <Text style={styles.previewCaption}>ÖRNEK PLAN</Text>
        </View>
        <Text style={styles.previewTitle}>{title.trim() || "Plan başlığı"}</Text>
        <View style={styles.previewMeta}>
          <View style={styles.previewMetaItem}>
            <Ionicons name="time-outline" size={15} color={mobileTheme.colors.textSecondary} />
            <Text style={styles.previewMetaText}>
              {formatTime(startMinutes)} – {formatTime(endMinutes)}
            </Text>
          </View>
          <View style={styles.previewMetaItem}>
            <Ionicons name="hourglass-outline" size={15} color={mobileTheme.colors.textSecondary} />
            <Text style={styles.previewMetaText}>{formatDuration(duration)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Plan bilgileri</Text>
          <Text style={styles.sectionDescription}>Düzenlemek istediğin alanları güncelle.</Text>
        </View>
        <View style={styles.stepIndicator}>
          <Text style={styles.stepIndicatorText}>01</Text>
          <View style={styles.stepIndicatorLine} />
          <Text style={styles.stepIndicatorMuted}>02</Text>
        </View>
      </View>

      <View style={styles.formCard}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Plan adı</Text>
          <TextInput
            accessibilityLabel="Plan adı"
            value={title}
            onChangeText={updateTitle}
            placeholder="Planına bir ad ver"
            placeholderTextColor={mobileTheme.colors.textMuted}
            maxLength={100}
            returnKeyType="done"
            style={styles.textInput}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.fieldHeading}>
            <Text style={styles.fieldLabel}>Alan</Text>
            <Text style={styles.fieldHint}>Değiştirmek için seç</Text>
          </View>
          <View style={styles.areaOptions}>
            {[
              { label: "Genel", icon: "apps-outline" as const },
              { label: "Kitap", icon: "book-outline" as const },
              { label: "Sınav", icon: "school-outline" as const },
              { label: "Spor", icon: "fitness-outline" as const },
              { label: "Dil", icon: "language-outline" as const },
            ].map(item => {
              const selected = item.label === area;
              return (
                <Pressable
                  key={item.label}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setArea(item.label);
                    setSaved(false);
                  }}
                  style={[styles.areaOption, selected && styles.areaOptionSelected]}
                >
                  <Ionicons
                    name={item.icon}
                    size={16}
                    color={selected ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                  />
                  <Text style={[styles.areaOptionText, selected && styles.areaOptionTextSelected]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.fieldHeading}>
            <Text style={styles.fieldLabel}>Süre</Text>
            <Text style={styles.fieldValue}>{formatDuration(duration)}</Text>
          </View>
          <View style={styles.chipRow}>
            {DURATION_OPTIONS.map(value => (
              <Chip
                key={value}
                label={`${value} dk`}
                selected={duration === value}
                onPress={() => updateDuration(value)}
              />
            ))}
          </View>
          <Text style={styles.helperText}>Süre değiştiğinde bitiş saati otomatik güncellenir.</Text>
        </View>

        <View style={styles.field}>
          <View style={styles.fieldHeading}>
            <Text style={styles.fieldLabel}>Hedef</Text>
            <Text style={styles.fieldHint}>Çözülecek soru</Text>
          </View>
          <View style={styles.goalControl}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hedefi azalt"
              onPress={() => {
                setGoal(String(Math.max(1, (validGoal ? goalValue : 1) - 5)));
                setSaved(false);
              }}
              style={styles.stepperButton}
            >
              <Ionicons name="remove" size={19} color={mobileTheme.colors.text} />
            </Pressable>
            <TextInput
              accessibilityLabel="Soru hedefi"
              value={goal}
              onChangeText={value => {
                setGoal(value.replace(/[^0-9]/g, ""));
                setSaved(false);
              }}
              keyboardType="number-pad"
              maxLength={4}
              style={styles.goalInput}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hedefi artır"
              onPress={() => {
                setGoal(String((validGoal ? goalValue : 0) + 5));
                setSaved(false);
              }}
              style={styles.stepperButton}
            >
              <Ionicons name="add" size={19} color={mobileTheme.colors.text} />
            </Pressable>
            <Text style={styles.goalUnit}>soru</Text>
          </View>
          {!validGoal ? <Text style={styles.errorText}>Pozitif bir hedef miktarı gir.</Text> : null}
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Zamanlama</Text>
          <Text style={styles.sectionDescription}>Planın ne zaman ve hangi günlerde gerçekleşsin?</Text>
        </View>
        <View style={styles.stepIndicator}>
          <Text style={styles.stepIndicatorMuted}>01</Text>
          <View style={styles.stepIndicatorLine} />
          <Text style={styles.stepIndicatorText}>02</Text>
        </View>
      </View>

      <View style={styles.formCard}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Başlangıç saati</Text>
          <View style={styles.timeDisplay}>
            <View style={styles.timeIcon}>
              <Ionicons name="time-outline" size={19} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.timeCopy}>
              <Text style={styles.timeValue}>{formatTime(startMinutes)}</Text>
              <Text style={styles.timeHint}>{isTomorrow ? "Yarın" : "Bugün"} · Bitiş {formatTime(endMinutes)}</Text>
            </View>
            <Text style={styles.timeDuration}>{duration} dk</Text>
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.fieldHeading}>
            <Text style={styles.fieldLabel}>Hızlı yeniden planla</Text>
            <Text style={styles.fieldHint}>Saati kaydır</Text>
          </View>
          <View style={styles.chipRow}>
            {SHIFT_OPTIONS.map(option => (
              <Chip
                key={option.minutes}
                label={option.label}
                onPress={() => shiftTime(option.minutes)}
                icon="swap-horizontal-outline"
              />
            ))}
          </View>
          <View style={styles.quickActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                const now = new Date();
                setStartMinutes(now.getHours() * 60 + now.getMinutes());
                setIsTomorrow(false);
                setSaved(false);
              }}
              style={styles.quickAction}
            >
              <Ionicons name="play-circle-outline" size={17} color={mobileTheme.colors.primary} />
              <Text style={styles.quickActionText}>Şimdiye al</Text>
            </Pressable>
            <View style={styles.quickActionDivider} />
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setStartMinutes(9 * 60);
                setIsTomorrow(true);
                setSaved(false);
              }}
              style={styles.quickAction}
            >
              <Ionicons name="calendar-outline" size={17} color={mobileTheme.colors.primary} />
              <Text style={styles.quickActionText}>Yarına taşı · 09:00</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Tekrar</Text>
          <View style={styles.chipRow}>
            <Chip label="Tekrar yok" selected={repeat === "none"} onPress={() => setRepeat("none")} />
            <Chip label="Her gün" selected={repeat === "daily"} onPress={() => setRepeat("daily")} />
            <Chip label="Hafta içi" selected={repeat === "weekdays"} onPress={() => setRepeat("weekdays")} />
          </View>
          <Text style={styles.helperText}>
            {repeat === "none"
              ? "Bu plan tekrar etmiyor; değişiklik yalnızca seçili güne uygulanır."
              : repeat === "daily"
                ? "Tekrar düzenlemesinin kapsamını aşağıdan belirleyebilirsin."
                : "Hafta içi tekrar eden serinin kapsamını aşağıdan belirleyebilirsin."}
          </Text>
          {repeat !== "none" ? (
            <View style={styles.scopeOptions}>
              <Chip label="Yalnızca bu gün" selected={editScope === "day"} onPress={() => setEditScope("day")} />
              <Chip label="Bu ve sonraki günler" selected={editScope === "series"} onPress={() => setEditScope("series")} />
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.scopeNotice}>
        <Ionicons name="information-circle-outline" size={19} color={mobileTheme.colors.primary} />
        <View style={styles.scopeCopy}>
          <Text style={styles.scopeTitle}>Uygulama kapsamı</Text>
          <Text style={styles.scopeDescription}>
            {repeat === "none"
              ? "Tekrar kapalı olduğu için değişiklik yalnızca bu planı etkiler."
              : editScope === "day"
                ? "Değişiklik yalnızca seçili gün için geçerli olacak."
                : "Değişiklik bu günden itibaren serinin sonraki tekrarlarına uygulanacak."}
          </Text>
        </View>
      </View>

      {saved ? (
        <View style={styles.savedNotice}>
          <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.success} />
          <Text style={styles.savedText}>Prototip değişiklikleri yerel önizlemeye uygulandı.</Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        <Button
          label="Değişiklikleri kaydet"
          onPress={() => setSaved(true)}
          disabled={!title.trim() || !validGoal}
        />
        <Text style={styles.footerHint}>Bu ekran prototiptir; gerçek plan verisi kaydedilmez.</Text>
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  headerCopy: { flex: 1, gap: 5 },
  eyebrow: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
    fontWeight: "700",
    letterSpacing: 1,
  },
  screenTitle: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  screenSubtitle: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary, lineHeight: 21 },
  prototypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  prototypeBadgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary, fontWeight: "700" },
  previewCard: {
    padding: mobileTheme.spacing.md,
    gap: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  previewTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  areaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  areaBadgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary, fontWeight: "700" },
  previewCaption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, letterSpacing: 0.7 },
  previewTitle: { ...mobileTheme.type.heading, fontSize: 18, color: mobileTheme.colors.text },
  previewMeta: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  previewMetaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  previewMetaText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  sectionTitle: { ...mobileTheme.type.heading, fontSize: 17, color: mobileTheme.colors.text },
  sectionDescription: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, marginTop: 3 },
  stepIndicator: { flexDirection: "row", alignItems: "center", gap: 6 },
  stepIndicatorText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary, fontWeight: "800" },
  stepIndicatorMuted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  stepIndicatorLine: { width: 18, height: 1, backgroundColor: mobileTheme.colors.border },
  formCard: {
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.lg,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  field: { gap: 10 },
  fieldHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  fieldLabel: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  fieldHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  fieldValue: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary, fontWeight: "700" },
  textInput: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  areaOptions: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  areaOption: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  areaOptionSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  areaOptionText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  areaOptionTextSelected: { color: mobileTheme.colors.primary, fontWeight: "700" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  scopeOptions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  helperText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, lineHeight: 18 },
  goalControl: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepperButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  goalInput: {
    minWidth: 72,
    height: 42,
    textAlign: "center",
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.bodyStrong,
  },
  goalUnit: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  errorText: { ...mobileTheme.type.caption, color: mobileTheme.colors.danger },
  timeDisplay: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 11,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  timeIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  timeCopy: { flex: 1, gap: 2 },
  timeValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  timeHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  timeDuration: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary, fontWeight: "700" },
  quickActions: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 3,
    gap: 12,
  },
  quickAction: { flex: 1, minHeight: 42, flexDirection: "row", alignItems: "center", gap: 6 },
  quickActionText: { ...mobileTheme.type.caption, color: mobileTheme.colors.text, fontWeight: "600" },
  quickActionDivider: { width: 1, height: 22, backgroundColor: mobileTheme.colors.border },
  scopeNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 13,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  scopeCopy: { flex: 1, gap: 3 },
  scopeTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  scopeDescription: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, lineHeight: 18 },
  savedNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  savedText: { ...mobileTheme.type.caption, color: mobileTheme.colors.text },
  footer: { gap: 9 },
  footerHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));
