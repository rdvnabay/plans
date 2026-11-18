import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { RecurringPlan, Weekday } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import {
  buildProgramScheduleState,
  ProgramScheduleSection,
  type ProgramScheduleInput,
} from "@/components/ui/ProgramScheduleSection";
import { mobileTheme, themedStyles } from "@/theme";

type ProgramDetailSheetBodyProps = {
  title: string;
  description: string;
  durationLabel: string;
  frequencyLabel: string;
  levelLabel: string;
  daysPerWeek: number;
  sessionDurationMinutes: number;
  highlights: readonly string[];
  bulletColor: string;
  defaultWeekdays: readonly Weekday[];
  activeRule?: RecurringPlan;
  isPending: boolean;
  onClose: () => void;
  onSaveSchedule: (schedule: ProgramScheduleInput) => void;
  onRemoveProgram: () => void;
};

/** Spor ve Mağaza program detay panellerinin ortak gövdesi: özet kutuları, gün/saat seçimi ve eylem düğmeleri. */
export function ProgramDetailSheetBody({
  title,
  description,
  durationLabel,
  frequencyLabel,
  levelLabel,
  daysPerWeek,
  sessionDurationMinutes,
  highlights,
  bulletColor,
  defaultWeekdays,
  activeRule,
  isPending,
  onClose,
  onSaveSchedule,
  onRemoveProgram,
}: ProgramDetailSheetBodyProps) {
  const isAdded = Boolean(activeRule);
  const initialSchedule = buildProgramScheduleState(defaultWeekdays, activeRule);
  const [weekdays, setWeekdays] = useState<Weekday[]>(() => initialSchedule.weekdays);
  const [isTimed, setIsTimed] = useState<boolean>(() => initialSchedule.isTimed);
  const [startMinutes, setStartMinutes] = useState<number>(() => initialSchedule.startMinutes);

  return (
    <View style={styles.body}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.description}>{description}</Text>

      <View style={styles.factsRow}>
        <View style={styles.factTile}>
          <Text textBreakStrategy="simple" style={styles.factValue}>
            {durationLabel}
          </Text>
          <Text style={styles.factLabel}>Süre</Text>
        </View>
        <View style={styles.factTile}>
          <Text textBreakStrategy="simple" style={styles.factValue}>
            {frequencyLabel}
          </Text>
          <Text style={styles.factLabel}>Sıklık</Text>
        </View>
        <View style={styles.factTile}>
          <Text textBreakStrategy="simple" style={styles.factValue}>
            {levelLabel}
          </Text>
          <Text style={styles.factLabel}>Seviye</Text>
        </View>
      </View>

      <ProgramScheduleSection
        weekdays={weekdays}
        recommendedDaysPerWeek={daysPerWeek}
        isTimed={isTimed}
        startMinutes={startMinutes}
        durationMinutes={sessionDurationMinutes}
        onChangeWeekdays={setWeekdays}
        onToggleTimed={setIsTimed}
        onChangeStartMinutes={setStartMinutes}
      />

      <View style={styles.listBlock}>
        <Text style={styles.listHeading}>Bu programda neler var?</Text>
        {highlights.map(item => (
          <View key={item} style={styles.bulletRow}>
            <Ionicons name="checkmark-circle-outline" size={16} color={bulletColor} />
            <Text style={styles.bulletText}>{item}</Text>
          </View>
        ))}
      </View>

      <View style={styles.actionsRow}>
        <View style={styles.secondaryAction}>
          <Button
            label={isAdded ? "Planından çıkar" : "Kapat"}
            variant="secondary"
            disabled={isPending}
            onPress={() => {
              if (isAdded) {
                onRemoveProgram();
              }
              onClose();
            }}
          />
        </View>
        <View style={styles.primaryAction}>
          <Button
            label={isAdded ? "Planı güncelle" : "Planıma ekle"}
            variant="primary"
            loading={isPending}
            onPress={() => {
              onSaveSchedule({ weekdays, isTimed, startMinutes });
              onClose();
            }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  body: { gap: mobileTheme.spacing.md },
  title: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  description: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  factsRow: { flexDirection: "row", flexWrap: "wrap", gap: mobileTheme.spacing.sm },
  factTile: {
    flexGrow: 1,
    flexBasis: 96,
    minHeight: 64,
    padding: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xxs,
  },
  factValue: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  factLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
  listBlock: { gap: mobileTheme.spacing.sm },
  listHeading: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: mobileTheme.spacing.sm },
  bulletText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.sm,
    marginTop: mobileTheme.spacing.xs,
  },
  secondaryAction: { flexGrow: 1, flexBasis: 120 },
  primaryAction: { flexGrow: 1.5, flexBasis: 160 },
}));
