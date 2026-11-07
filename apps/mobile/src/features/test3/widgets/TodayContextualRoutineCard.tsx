import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type RoutinePhase = "morning" | "midday" | "evening";
type IconName = keyof typeof Ionicons.glyphMap;

interface RoutineStep {
  id: string;
  label: string;
  icon: IconName;
  done: boolean;
}

const ROUTINE_DATA: Record<RoutinePhase, { label: string; icon: IconName; time: string; steps: RoutineStep[] }> = {
  morning: {
    label: "Sabah Başlatıcı",
    icon: "sunny-outline",
    time: "07:00 - 08:30",
    steps: [
      { id: "m1", label: "1 bardak limonlu ılık su", icon: "water-outline", done: true },
      { id: "m2", label: "10 dk hafif esneme & güneş ışığı", icon: "sunny-outline", done: true },
      { id: "m3", label: "Günün en önemli 3 taşını (MIT) belirleme", icon: "disc-outline", done: true },
      { id: "m4", label: "İlk 60 dk telefonsuz odak", icon: "phone-portrait-outline", done: false },
    ],
  },
  midday: {
    label: "Öğle Şarjı",
    icon: "partly-sunny-outline",
    time: "12:30 - 13:30",
    steps: [
      { id: "d1", label: "Hafif ve dengeli protein öğünü", icon: "nutrition-outline", done: false },
      { id: "d2", label: "15 dk yürüyüş veya göz dinlendirme", icon: "walk-outline", done: false },
      { id: "d3", label: "Günün ilk yarısını değerlendirme", icon: "checkbox-outline", done: false },
    ],
  },
  evening: {
    label: "Akşam Kapanışı",
    icon: "moon-outline",
    time: "21:00 - 22:30",
    steps: [
      { id: "e1", label: "Ekranları sarı ışık / gece moduna alma", icon: "laptop-outline", done: false },
      { id: "e2", label: "Yarın için kıyafet ve ajanda hazırlığı", icon: "calendar-outline", done: false },
      { id: "e3", label: "20 dk kitap okuma & teşekkür günlüğü", icon: "book-outline", done: false },
    ],
  },
};

export function TodayContextualRoutineCard() {
  const [activePhase, setActivePhase] = useState<RoutinePhase>("morning");
  const [data, setData] = useState(ROUTINE_DATA);

  const toggleStep = (stepId: string) => {
    setData(prev => {
      const currentPhaseData = prev[activePhase];
      const updatedSteps = currentPhaseData.steps.map(s => (s.id === stepId ? { ...s, done: !s.done } : s));
      return {
        ...prev,
        [activePhase]: {
          ...currentPhaseData,
          steps: updatedSteps,
        },
      };
    });
  };

  const currentPhase = data[activePhase];
  const completedSteps = currentPhase.steps.filter(s => s.done).length;

  return (
    <Card>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="sparkles-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Bağlamsal Rutin Kapsülü</Text>
            <Text style={styles.cardSubtitle}>
              {currentPhase.label} · {completedSteps}/{currentPhase.steps.length} adım tamamlandı
            </Text>
          </View>
        </View>
      </View>

      {/* 3 Faz Seçici Sekmeler (Min 48dp) */}
      <View style={styles.phaseSelector}>
        {(["morning", "midday", "evening"] as RoutinePhase[]).map(phaseKey => {
          const isSelected = activePhase === phaseKey;
          const phase = data[phaseKey];
          return (
            <Pressable
              key={phaseKey}
              style={[styles.phaseTab, isSelected && styles.phaseTabActive]}
              onPress={() => setActivePhase(phaseKey)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={phase.label}
            >
              <Ionicons
                name={phase.icon}
                size={16}
                color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
              />
              <Text style={[styles.phaseTabText, isSelected && styles.phaseTabTextActive]}>
                {phase.label.split(" ")[0]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Faz Saat Aralığı */}
      <View style={styles.timeTagRow}>
        <Ionicons name="time-outline" size={14} color={mobileTheme.colors.textMuted} />
        <Text style={styles.timeTagText}>Önerilen zaman: {currentPhase.time}</Text>
      </View>

      {/* Adımlar Listesi */}
      <View style={styles.stepsList}>
        {currentPhase.steps.map(step => {
          const isDone = step.done;
          return (
            <Pressable
              key={step.id}
              style={[styles.stepRow, isDone && styles.stepRowDone]}
              onPress={() => toggleStep(step.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
              accessibilityLabel={`${step.label}, ${isDone ? "yapıldı" : "yapılmadı"}`}
            >
              <View style={styles.stepIconBox}>
                <Ionicons
                  name={step.icon}
                  size={18}
                  color={isDone ? mobileTheme.colors.success : mobileTheme.colors.primary}
                />
              </View>

              <Text style={[styles.stepLabel, isDone && styles.stepLabelDone]}>{step.label}</Text>

              <View style={[styles.checkBadge, isDone && styles.checkBadgeDone]}>
                {isDone && <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onPrimary} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  phaseSelector: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    marginBottom: 10,
  },
  phaseTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 8,
    gap: 6,
  },
  phaseTabActive: {
    backgroundColor: mobileTheme.colors.surface,
  },
  phaseTabText: {
    fontSize: 12,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  phaseTabTextActive: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  timeTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  timeTagText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  stepsList: {
    gap: 8,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    minHeight: 48,
    gap: 12,
  },
  stepRowDone: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderColor: mobileTheme.colors.border,
  },
  stepIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  stepLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    color: mobileTheme.colors.text,
  },
  stepLabelDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  checkBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBadgeDone: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.success,
  },
}));
