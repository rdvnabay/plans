import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { mobileTheme, themedStyles } from "@/theme";
import { BentoDeskPrototype } from "./BentoDeskPrototype";
import { CampusCompassPrototype } from "./CampusCompassPrototype";
import { DailyNotebookPrototype } from "./DailyNotebookPrototype";
import { FocusTowersPrototype } from "./FocusTowersPrototype";
import { getStudentScenarioData } from "./scenarioData";
import { PROTOTYPE_SPECS, SCENARIO_SPECS, type PrototypeId, type StudentScenarioId } from "./types";
import { WeeklyRhythmPrototype } from "./WeeklyRhythmPrototype";

/**
 * Dersler > Özet Sayfası UI/UX Prototip Laboratuvarı:
 * Üstteki "Kayıtlı Ders / Haftalık Saat" sayaçlarını ve alttaki "Derslerim" listesini barındırmayan,
 * öğrenci gözünden anlaşılır, sade ve erişilebilir 5 özgün özet sayfası kurgusu.
 */
export function Test2Screen() {
  const [activePrototype, setActivePrototype] = useState<PrototypeId>("compass");
  const [activeScenario, setActiveScenario] = useState<StudentScenarioId>("in_class");
  const [completedHomeworkIds, setCompletedHomeworkIds] = useState<string[]>([]);

  const currentSpec = useMemo(
    () => PROTOTYPE_SPECS.find(item => item.id === activePrototype) ?? PROTOTYPE_SPECS[0],
    [activePrototype]
  );

  const scenarioData = useMemo(() => getStudentScenarioData(activeScenario), [activeScenario]);

  const handleToggleHomework = (id: string) => {
    setCompletedHomeworkIds(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]));
  };

  return (
    <Screen>
      <View style={styles.rootStack}>
        <ScreenHeader
          title="Dersler · Özet Prototipleri"
          subtitle="Öğrenci odaklı, sade ve erişilebilir 5 özgün arayüz kurgusu"
        />

        {/* 1. Prototip Seçici ve Tasarım Rasyoneli Kartı */}
        <Card style={styles.controlCard}>
          <View style={styles.sectionLabelRow}>
            <Ionicons name="layers-outline" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.sectionLabelText}>PROTOTİP SEÇİMİ (5 KONSEPT)</Text>
          </View>

          <View style={styles.chipWrap}>
            {PROTOTYPE_SPECS.map(spec => (
              <Chip
                key={spec.id}
                label={spec.shortLabel}
                selected={spec.id === activePrototype}
                onPress={() => setActivePrototype(spec.id)}
              />
            ))}
          </View>

          <View style={styles.specBox}>
            <Text style={styles.specTitle}>{currentSpec.title}</Text>
            <View style={styles.questionRow}>
              <Ionicons name="help-circle-outline" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.questionText}>Öğrenci Sorusu: “{currentSpec.studentQuestion}”</Text>
            </View>
            <Text style={styles.principleText}>{currentSpec.uxPrinciple}</Text>
          </View>

          {/* Öğrenci Anı / Durum Simülatörü */}
          <View style={styles.scenarioSection}>
            <View style={styles.sectionLabelRow}>
              <Ionicons name="time-outline" size={15} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.scenarioLabelText}>ÖĞRENCİ ANI SİMÜLASYONU</Text>
            </View>
            <View style={styles.chipWrap}>
              {SCENARIO_SPECS.map(scenario => (
                <Chip
                  key={scenario.id}
                  label={`${scenario.label} (${scenario.clockLabel})`}
                  selected={scenario.id === activeScenario}
                  onPress={() => setActiveScenario(scenario.id)}
                />
              ))}
            </View>
          </View>
        </Card>

        {/* 2. Aktif Prototip Sahnesi */}
        {activePrototype === "compass" ? (
          <CampusCompassPrototype
            data={scenarioData}
            completedHomeworkIds={completedHomeworkIds}
            onToggleHomework={handleToggleHomework}
          />
        ) : activePrototype === "notebook" ? (
          <DailyNotebookPrototype
            data={scenarioData}
            completedHomeworkIds={completedHomeworkIds}
            onToggleHomework={handleToggleHomework}
          />
        ) : activePrototype === "bento" ? (
          <BentoDeskPrototype
            data={scenarioData}
            completedHomeworkIds={completedHomeworkIds}
            onToggleHomework={handleToggleHomework}
          />
        ) : activePrototype === "towers" ? (
          <FocusTowersPrototype
            data={scenarioData}
            completedHomeworkIds={completedHomeworkIds}
            onToggleHomework={handleToggleHomework}
          />
        ) : (
          <WeeklyRhythmPrototype
            data={scenarioData}
            completedHomeworkIds={completedHomeworkIds}
            onToggleHomework={handleToggleHomework}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  rootStack: {
    gap: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.xl,
  },
  controlCard: {
    gap: 12,
  },
  sectionLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionLabelText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    letterSpacing: 0.4,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  specBox: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  specTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  questionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  questionText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    flex: 1,
  },
  principleText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  scenarioSection: {
    gap: 8,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  scenarioLabelText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
}));
