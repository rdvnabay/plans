import { Text, View } from "react-native";
import type { RecurringPlan } from "@personalhub/shared";
import { IconButton } from "@/components/ui/IconButton";
import { ProgramDetailSheetBody } from "@/components/ui/ProgramDetailSheetBody";
import type { ProgramScheduleInput } from "@/components/ui/ProgramScheduleSection";
import { Sheet } from "@/components/ui/Sheet";
import { weekdaysForSportsProgram, type SportsDiscoverProgram } from "@/features/sports/sportsDiscoverCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type SportsProgramSheetProps = {
  program: SportsDiscoverProgram | null;
  todayKey: string;
  activeRule?: RecurringPlan;
  isPending?: boolean;
  onClose: () => void;
  onSaveSchedule: (program: SportsDiscoverProgram, schedule: ProgramScheduleInput) => void;
  onRemoveProgram: (program: SportsDiscoverProgram) => void;
};

/** Seçilen spor programının ayrıntılarını, gün/saat seçimini ve plana ekleme/güncelleme eylemini gösteren alt panel. */
export function SportsProgramSheet({
  program,
  todayKey,
  activeRule,
  isPending = false,
  onClose,
  onSaveSchedule,
  onRemoveProgram,
}: SportsProgramSheetProps) {
  const header = program ? (
    <View style={styles.headerRow}>
      <Text style={styles.eyebrow}>{`${program.goal.toLocaleUpperCase("tr-TR")} · PROGRAM`}</Text>
      <IconButton icon="close" label="Kapat" variant="plain" onPress={onClose} />
    </View>
  ) : null;

  return (
    <Sheet visible={program !== null} header={header} onClose={onClose}>
      {program ? (
        <ProgramDetailSheetBody
          key={`${program.id}-${activeRule?.id ?? "new"}-${todayKey}`}
          title={program.title}
          description={program.description}
          durationLabel={program.durationLabel}
          frequencyLabel={program.frequencyLabel}
          levelLabel={program.level}
          daysPerWeek={program.daysPerWeek}
          sessionDurationMinutes={program.sessionDurationMinutes}
          highlights={program.highlights}
          bulletColor={mobileTheme.colors.success}
          defaultWeekdays={weekdaysForSportsProgram(program.daysPerWeek, todayKey)}
          activeRule={activeRule}
          isPending={isPending}
          onClose={onClose}
          onSaveSchedule={schedule => onSaveSchedule(program, schedule)}
          onRemoveProgram={() => onRemoveProgram(program)}
        />
      ) : null}
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  eyebrow: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.success,
    letterSpacing: 1,
    flexShrink: 1,
  },
}));
