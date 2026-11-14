import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytPlanDayKey, TytSectionKey } from "./types";
import { TYT_DAYS, TYT_SUBJECTS, getSubjectMeta } from "./tytData";

type TytAddPlanSheetProps = {
  visible: boolean;
  defaultDay: TytPlanDayKey;
  onClose: () => void;
  onAddPlan: (payload: {
    day: TytPlanDayKey;
    timeSlot: string | null;
    section: TytSectionKey;
    topic: string;
    targetMinutes: number;
    targetQuestions: number;
    recurring: boolean;
  }) => void;
};

const SLOT_OPTIONS: readonly { label: string; value: string | null }[] = [
  { label: "Gün içinde", value: null },
  { label: "09:00", value: "09:00" },
  { label: "17:30", value: "17:30" },
  { label: "19:30", value: "19:30" },
  { label: "21:00", value: "21:00" },
];

/** Plan item creator supporting hourly slots, flexible blocks, and weekly recurrence. */
export function TytAddPlanSheet({ visible, defaultDay, onClose, onAddPlan }: TytAddPlanSheetProps) {
  return (
    <Sheet visible={visible} title="Plana Konu Ekle" onClose={onClose}>
      {visible ? <AddPlanSheetBody defaultDay={defaultDay} onClose={onClose} onAddPlan={onAddPlan} /> : null}
    </Sheet>
  );
}

function AddPlanSheetBody({ defaultDay, onClose, onAddPlan }: Omit<TytAddPlanSheetProps, "visible">) {
  const [day, setDay] = useState<TytPlanDayKey>(defaultDay);
  const [section, setSection] = useState<TytSectionKey>("tyt_mat");
  const [topic, setTopic] = useState(getSubjectMeta("tyt_mat").topics[0]);
  const [timeSlot, setTimeSlot] = useState<string | null>("19:30");
  const [targetMinutes, setTargetMinutes] = useState(35);
  const [targetQuestions, setTargetQuestions] = useState(25);
  const [recurring, setRecurring] = useState(false);

  const subjectMeta = getSubjectMeta(section);

  const handleSelectSection = (next: TytSectionKey) => {
    setSection(next);
    setTopic(getSubjectMeta(next).topics[0]);
  };

  const handleSave = () => {
    onAddPlan({
      day,
      timeSlot,
      section,
      topic,
      targetMinutes,
      targetQuestions,
      recurring,
    });
    onClose();
  };

  return (
    <View style={styles.root}>
      <View style={styles.block}>
        <Text style={styles.label}>Gün</Text>
        <View style={styles.chipsWrap}>
          {TYT_DAYS.map(item => (
            <Chip key={item.key} label={item.shortLabel} selected={day === item.key} onPress={() => setDay(item.key)} />
          ))}
        </View>
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Saat Dilimi</Text>
        <View style={styles.chipsWrap}>
          {SLOT_OPTIONS.map(slot => (
            <Chip
              key={slot.label}
              label={slot.label}
              selected={timeSlot === slot.value}
              onPress={() => setTimeSlot(slot.value)}
            />
          ))}
        </View>
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Ders</Text>
        <View style={styles.chipsWrap}>
          {TYT_SUBJECTS.map(item => (
            <Chip
              key={item.key}
              label={item.shortLabel}
              selected={section === item.key}
              onPress={() => handleSelectSection(item.key)}
            />
          ))}
        </View>
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Konu</Text>
        <View style={styles.chipsWrap}>
          {subjectMeta.topics.map(item => (
            <Chip key={item} label={item} selected={topic === item} onPress={() => setTopic(item)} />
          ))}
        </View>
      </View>

      <NumberStepper
        label="Hedef Süre"
        value={targetMinutes}
        onChange={setTargetMinutes}
        unit="dk"
        step={5}
        min={15}
        max={120}
        presets={[25, 35, 45, 60]}
      />

      <NumberStepper
        label="Hedef Soru"
        value={targetQuestions}
        onChange={setTargetQuestions}
        unit="soru"
        step={5}
        min={10}
        max={80}
        presets={[15, 25, 30, 40]}
      />

      <View style={styles.block}>
        <Chip
          label={recurring ? "Her hafta bu güne tekrarla" : "Tek seferlik plan"}
          icon={recurring ? "repeat" : "calendar-outline"}
          selected={recurring}
          onPress={() => setRecurring(prev => !prev)}
        />
      </View>

      <Button label="Plana Kaydet" onPress={handleSave} />
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  block: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontWeight: "600" },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
}));
