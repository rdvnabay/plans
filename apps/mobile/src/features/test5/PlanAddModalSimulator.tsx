import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import { PLAN_AREAS } from "./mockData";
import { AccordionInlineKindPrototype } from "./prototypes/AccordionInlineKindPrototype";
import { BentoGridKindPrototype } from "./prototypes/BentoGridKindPrototype";
import { CommandHudKindPrototype } from "./prototypes/CommandHudKindPrototype";
import { RadialDialKindPrototype } from "./prototypes/RadialDialKindPrototype";
import { SmartIntentKindPrototype } from "./prototypes/SmartIntentKindPrototype";
import type { Prototype5Id, SelectedPlanAreaState } from "./types";

type Props = {
  visible: boolean;
  activePrototype: Prototype5Id;
  onClose: () => void;
  onAddSuccess?: (summary: string) => void;
};

const TIME_SLOTS = [
  { label: "Gün içinde", value: null },
  { label: "09:00", value: "09:00" },
  { label: "14:30", value: "14:30" },
  { label: "19:30", value: "19:30" },
  { label: "21:00", value: "21:00" },
];

export function PlanAddModalSimulator({ visible, activePrototype, onClose, onAddSuccess }: Props) {
  const [selectedArea, setSelectedArea] = useState<SelectedPlanAreaState>({
    areaKey: "exams",
    subItemId: "tyt_mat",
  });
  const [timeSlot, setTimeSlot] = useState<string | null>("19:30");
  const [duration, setDuration] = useState(45);
  const [targetAmount, setTargetAmount] = useState(30);

  const currentAreaMeta = PLAN_AREAS.find(a => a.key === selectedArea.areaKey) ?? PLAN_AREAS[0];
  const currentSubItem = currentAreaMeta.subItems.find(s => s.id === selectedArea.subItemId);

  const handleSave = () => {
    const title =
      selectedArea.areaKey === "general"
        ? selectedArea.customTitle || "Genel Plan"
        : `${currentAreaMeta.shortLabel}: ${currentSubItem?.title ?? ""}`;
    const timeText = timeSlot ? timeSlot : "Gün içinde";
    const targetText = currentAreaMeta.defaultUnit
      ? `${targetAmount} ${currentAreaMeta.defaultUnit}`
      : `${duration} dk`;

    onAddSuccess?.(`"${title}" (${timeText}, ${duration} dk, ${targetText}) eklendi!`);
    onClose();
  };

  return (
    <Sheet visible={visible} title="Yeni Plan Ekle" onClose={onClose}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        {/* ======================================================== */}
        {/* 1/3 BÖLÜMÜ: ALAN SEÇİMİ (SEÇİLİ PROTOTİP BURADA ÇALIŞIR) */}
        {/* ======================================================== */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.stepBadgeText}>1 / 3</Text>
            </View>
            <Text style={styles.sectionStepTitle}>Alan & Konu Seçimi</Text>
          </View>

          {activePrototype === "bento" && <BentoGridKindPrototype selected={selectedArea} onSelect={setSelectedArea} />}
          {activePrototype === "dial" && <RadialDialKindPrototype selected={selectedArea} onSelect={setSelectedArea} />}
          {activePrototype === "intent" && (
            <SmartIntentKindPrototype
              selected={selectedArea}
              onSelect={setSelectedArea}
              onApplyIntentPreset={preset => {
                setDuration(preset.duration);
              }}
            />
          )}
          {activePrototype === "accordion" && (
            <AccordionInlineKindPrototype selected={selectedArea} onSelect={setSelectedArea} />
          )}
          {activePrototype === "hud" && <CommandHudKindPrototype selected={selectedArea} onSelect={setSelectedArea} />}
        </View>

        <View style={styles.divider} />

        {/* ======================================================== */}
        {/* 2/3 BÖLÜMÜ: ZAMANLAMA (BAŞLANGIÇ & SÜRE)                 */}
        {/* ======================================================== */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.stepBadgeText}>2 / 3</Text>
            </View>
            <Text style={styles.sectionStepTitle}>Zamanlama & Süre</Text>
          </View>

          <View style={styles.timeSlotsRow}>
            {TIME_SLOTS.map(slot => (
              <Chip
                key={slot.label}
                label={slot.label}
                selected={timeSlot === slot.value}
                onPress={() => setTimeSlot(slot.value)}
              />
            ))}
          </View>

          <NumberStepper
            label="Planlanan Süre"
            value={duration}
            onChange={setDuration}
            unit="dk"
            step={5}
            min={15}
            max={180}
            presets={[25, 45, 60, 90]}
          />
        </View>

        <View style={styles.divider} />

        {/* ======================================================== */}
        {/* 3/3 BÖLÜMÜ: HEDEF VE ÇIKTI                               */}
        {/* ======================================================== */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionStepBadge}>
              <Text style={styles.stepBadgeText}>3 / 3</Text>
            </View>
            <Text style={styles.sectionStepTitle}>Hedef ({currentAreaMeta.defaultUnit ?? "Süre"})</Text>
          </View>

          {currentAreaMeta.defaultUnit ? (
            <NumberStepper
              label={`Hedef Miktar (${currentAreaMeta.defaultUnit})`}
              value={targetAmount}
              onChange={setTargetAmount}
              unit={currentAreaMeta.defaultUnit}
              step={5}
              min={5}
              max={200}
              presets={[15, 25, 40, 60]}
            />
          ) : (
            <View style={styles.targetHintBox}>
              <Ionicons name="timer-outline" size={18} color={mobileTheme.colors.primary} />
              <Text style={styles.targetHintText}>
                Bu alan süre bazlı takip edilir ({duration} dakika çalışma planlandı).
              </Text>
            </View>
          )}
        </View>

        {/* Kaydet / Plana Ekle Butonu */}
        <View style={styles.actionWrap}>
          <Button label="Bu Planı Kaydet" onPress={handleSave} />
        </View>
      </ScrollView>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  scrollBody: {
    paddingBottom: 20,
    gap: 14,
  },
  sectionWrap: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  sectionStepBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.xs,
    backgroundColor: mobileTheme.colors.primary,
  },
  stepBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  sectionStepTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  timeSlotsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  targetHintBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  targetHintText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: mobileTheme.colors.border,
    marginVertical: 4,
  },
  actionWrap: {
    marginTop: 8,
  },
}));
