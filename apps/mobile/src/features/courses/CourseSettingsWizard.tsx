import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CourseEducationLevel, CourseSettingsData } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

interface CourseSettingsWizardProps {
  settings: CourseSettingsData;
  isSaving?: boolean;
  onChange: (next: CourseSettingsData) => void;
}

const PRESETS: Record<
  CourseEducationLevel,
  { label: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap; defaults: CourseSettingsData }
> = {
  k12: {
    label: "Okul / Lise",
    subtitle: "40 dk ders + 10 dk teneffüs",
    icon: "school-outline",
    defaults: {
      educationLevel: "k12",
      dayStartTime: "08:30",
      lessonDurationMinutes: 40,
      breakDurationMinutes: 10,
      lunchDurationMinutes: 45,
      lunchAfterPeriod: 4,
      totalPeriods: 7,
    },
  },
  university: {
    label: "Üniversite",
    subtitle: "50 dk oturum + 10 dk ara",
    icon: "library-outline",
    defaults: {
      educationLevel: "university",
      dayStartTime: "09:00",
      lessonDurationMinutes: 50,
      breakDurationMinutes: 10,
      lunchDurationMinutes: 60,
      lunchAfterPeriod: 3,
      totalPeriods: 6,
    },
  },
  custom: {
    label: "İlkokul / Özel",
    subtitle: "30 dk ders + 15 dk mola",
    icon: "options-outline",
    defaults: {
      educationLevel: "custom",
      dayStartTime: "09:00",
      lessonDurationMinutes: 30,
      breakDurationMinutes: 15,
      lunchDurationMinutes: 45,
      lunchAfterPeriod: 4,
      totalPeriods: 6,
    },
  },
};

export function CourseSettingsWizard({ settings, isSaving, onChange }: CourseSettingsWizardProps) {
  const adjustValue = (
    field: "lessonDurationMinutes" | "breakDurationMinutes" | "lunchDurationMinutes",
    delta: number,
    min: number,
    max: number
  ) => {
    const nextValue = Math.max(min, Math.min(max, settings[field] + delta));
    onChange({ ...settings, [field]: nextValue });
  };

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconWrap}>
          <Ionicons name="notifications-outline" size={18} color={mobileTheme.colors.primary} />
        </View>
        <View style={styles.headerTextCol}>
          <Text style={styles.title}>Akıllı Zil & Süre Sihirbazı</Text>
          <Text style={styles.subtitle}>
            Tek dokunuşla tüm ders ve teneffüs saatlerini otomatik hesapla{isSaving ? " · Kaydediliyor…" : ""}
          </Text>
        </View>
      </View>

      <View style={styles.presetRow}>
        {(Object.keys(PRESETS) as CourseEducationLevel[]).map(key => {
          const item = PRESETS[key];
          const active = settings.educationLevel === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${item.label} şablonu`}
              onPress={() => onChange(PRESETS[key].defaults)}
              style={[styles.presetBtn, active && styles.presetBtnActive]}
            >
              <Ionicons
                name={item.icon}
                size={16}
                color={active ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.presetLabel, active && styles.presetLabelActive]}>{item.label}</Text>
              <Text style={styles.presetSub} numberOfLines={2}>
                {item.subtitle}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metricPill}>
          <Text style={styles.metricLabel}>Ders Süresi</Text>
          <View style={styles.stepperRow}>
            <Pressable
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Ders süresini azalt"
              onPress={() => adjustValue("lessonDurationMinutes", -5, 20, 90)}
              style={styles.stepBtn}
            >
              <Ionicons name="remove" size={16} color={mobileTheme.colors.text} />
            </Pressable>
            <Text style={styles.metricValue}>{settings.lessonDurationMinutes} dk</Text>
            <Pressable
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Ders süresini artır"
              onPress={() => adjustValue("lessonDurationMinutes", 5, 20, 90)}
              style={styles.stepBtn}
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.text} />
            </Pressable>
          </View>
        </View>

        <View style={styles.metricPill}>
          <Text style={styles.metricLabel}>Teneffüs</Text>
          <View style={styles.stepperRow}>
            <Pressable
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Teneffüs süresini azalt"
              onPress={() => adjustValue("breakDurationMinutes", -5, 5, 30)}
              style={styles.stepBtn}
            >
              <Ionicons name="remove" size={16} color={mobileTheme.colors.text} />
            </Pressable>
            <Text style={styles.metricValue}>{settings.breakDurationMinutes} dk</Text>
            <Pressable
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Teneffüs süresini artır"
              onPress={() => adjustValue("breakDurationMinutes", 5, 5, 30)}
              style={styles.stepBtn}
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.text} />
            </Pressable>
          </View>
        </View>

        <View style={styles.metricPill}>
          <Text style={styles.metricLabel}>Öğle Arası</Text>
          <View style={styles.stepperRow}>
            <Pressable
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Öğle arasını azalt"
              onPress={() => adjustValue("lunchDurationMinutes", -5, 15, 90)}
              style={styles.stepBtn}
            >
              <Ionicons name="remove" size={16} color={mobileTheme.colors.text} />
            </Pressable>
            <Text style={styles.metricValue}>{settings.lunchDurationMinutes} dk</Text>
            <Pressable
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Öğle arasını artır"
              onPress={() => adjustValue("lunchDurationMinutes", 5, 15, 90)}
              style={styles.stepBtn}
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.text} />
            </Pressable>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: { padding: 14, gap: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextCol: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  presetRow: { flexDirection: "row", gap: 8 },
  presetBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  presetBtnActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  presetLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  presetLabelActive: { color: mobileTheme.colors.primary },
  presetSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  metricsGrid: { flexDirection: "row", gap: 8 },
  metricPill: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  metricLabel: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textMuted },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    gap: 8,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  metricValue: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
}));
