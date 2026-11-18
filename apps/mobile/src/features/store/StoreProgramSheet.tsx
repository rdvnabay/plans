import { Text, View } from "react-native";
import type { RecurringPlan } from "@personalhub/shared";
import { IconButton } from "@/components/ui/IconButton";
import { ProgramDetailSheetBody } from "@/components/ui/ProgramDetailSheetBody";
import type { ProgramScheduleInput } from "@/components/ui/ProgramScheduleSection";
import { Sheet } from "@/components/ui/Sheet";
import { weekdaysForProgram, type StoreProgram } from "@/features/store/storeCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type StoreProgramSheetProps = {
  program: StoreProgram | null;
  todayKey: string;
  activeRule?: RecurringPlan;
  isPending?: boolean;
  onClose: () => void;
  onSaveSchedule: (program: StoreProgram, schedule: ProgramScheduleInput) => void;
  onRemoveProgram: (program: StoreProgram) => void;
};

/** Seçilen programın ayrıntılarını, gün/saat seçimini ve plan eylemini gösteren alt panel. */
export function StoreProgramSheet({
  program,
  todayKey,
  activeRule,
  isPending = false,
  onClose,
  onSaveSchedule,
  onRemoveProgram,
}: StoreProgramSheetProps) {
  const header = program ? (
    <View style={styles.headerRow}>
      <Text style={styles.eyebrow}>{`${program.category.toLocaleUpperCase("tr-TR")} · PROGRAM`}</Text>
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
          durationLabel={program.durationDetailLabel}
          frequencyLabel={program.frequencyLabel}
          levelLabel={program.level}
          daysPerWeek={program.daysPerWeek}
          sessionDurationMinutes={program.sessionDurationMinutes}
          highlights={program.highlights}
          bulletColor={mobileTheme.colors.primary}
          defaultWeekdays={weekdaysForProgram(program.daysPerWeek, todayKey)}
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
    color: mobileTheme.colors.primary,
    letterSpacing: 1,
    flexShrink: 1,
  },
}));
