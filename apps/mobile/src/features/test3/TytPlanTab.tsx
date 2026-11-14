import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytPlanDayKey, TytPlanItem } from "./types";
import { TYT_DAYS, formatMinutesLabel, getSubjectMeta, resolveToneColors } from "./tytData";

type TytPlanTabProps = {
  selectedDay: TytPlanDayKey;
  todayDay: TytPlanDayKey;
  allPlanItems: readonly TytPlanItem[];
  onSelectDay: (day: TytPlanDayKey) => void;
  onTogglePlanDone: (planId: string) => void;
  onDeletePlan: (planId: string) => void;
  onStartTimerForPlan: (item: TytPlanItem) => void;
  onOpenAddPlan: (day: TytPlanDayKey) => void;
};

/** Weekly Pzt-Paz planner split cleanly into timed slots and flexible daily blocks. */
export function TytPlanTab({
  selectedDay,
  todayDay,
  allPlanItems,
  onSelectDay,
  onTogglePlanDone,
  onDeletePlan,
  onStartTimerForPlan,
  onOpenAddPlan,
}: TytPlanTabProps) {
  const dayMeta = TYT_DAYS.find(d => d.key === selectedDay) ?? TYT_DAYS[0];
  const dayItems = allPlanItems.filter(item => item.day === selectedDay);
  const timedItems = dayItems
    .filter(item => item.timeSlot !== null)
    .sort((a, b) => (a.timeSlot ?? "").localeCompare(b.timeSlot ?? ""));
  const flexibleItems = dayItems.filter(item => item.timeSlot === null);
  const totalMinutes = dayItems.reduce((sum, item) => sum + item.targetMinutes, 0);
  const doneCount = dayItems.filter(item => item.done).length;

  return (
    <View style={styles.root}>
      <Card style={styles.weekCard}>
        <View style={styles.weekRow}>
          {TYT_DAYS.map(day => {
            const count = allPlanItems.filter(item => item.day === day.key).length;
            const selected = day.key === selectedDay;
            const isToday = day.key === todayDay;
            return (
              <Pressable
                key={day.key}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                accessibilityLabel={`${day.label}, ${count} plan`}
                onPress={() => onSelectDay(day.key)}
                style={({ pressed }) => [styles.dayTab, selected && styles.dayTabSelected, pressed && styles.pressed]}
              >
                <Text style={[styles.dayLabel, selected && styles.dayLabelSelected]}>{day.shortLabel}</Text>
                <Text style={[styles.dayCount, selected && styles.dayCountSelected]}>
                  {count === 0 ? (isToday ? "Bugün" : "-") : `${count}`}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <SectionHeader
        title={`${dayMeta.label}${selectedDay === todayDay ? " · Bugün" : ""}`}
        trailing={
          <Text style={styles.daySummary}>
            {doneCount}/{dayItems.length} · {totalMinutes === 0 ? "0 dk" : formatMinutesLabel(totalMinutes)}
          </Text>
        }
      />

      {dayItems.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{dayMeta.label} günü boş görünüyor</Text>
          <Text style={styles.emptyText}>Saatli bir çalışma bloğu veya esnek tekrar konusu ekleyebilirsin.</Text>
          <Button label={`${dayMeta.label} Gününe Plan Ekle`} onPress={() => onOpenAddPlan(selectedDay)} />
        </Card>
      ) : (
        <View style={styles.sections}>
          {timedItems.length > 0 ? (
            <PlanGroup
              heading="Saatli Akış"
              items={timedItems}
              onToggleDone={onTogglePlanDone}
              onDelete={onDeletePlan}
              onStartTimer={onStartTimerForPlan}
            />
          ) : null}

          {flexibleItems.length > 0 ? (
            <PlanGroup
              heading="Gün İçinde Esnek"
              items={flexibleItems}
              onToggleDone={onTogglePlanDone}
              onDelete={onDeletePlan}
              onStartTimer={onStartTimerForPlan}
            />
          ) : null}

          <Button
            label={`+ ${dayMeta.label} Planına Ekle`}
            variant="secondary"
            onPress={() => onOpenAddPlan(selectedDay)}
          />
        </View>
      )}
    </View>
  );
}

type PlanGroupProps = {
  heading: string;
  items: readonly TytPlanItem[];
  onToggleDone: (planId: string) => void;
  onDelete: (planId: string) => void;
  onStartTimer: (item: TytPlanItem) => void;
};

function PlanGroup({ heading, items, onToggleDone, onDelete, onStartTimer }: PlanGroupProps) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>{heading}</Text>
      {items.map(item => {
        const subject = getSubjectMeta(item.section);
        const tone = resolveToneColors(subject.tone);
        return (
          <Card key={item.id} style={[styles.itemCard, item.done && styles.itemDone]}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.done }}
              accessibilityLabel={`${item.topic} tamamlandı işaretle`}
              onPress={() => onToggleDone(item.id)}
              style={styles.iconAction}
            >
              <Ionicons
                name={item.done ? "checkmark-circle" : "ellipse-outline"}
                size={22}
                color={item.done ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
              />
            </Pressable>

            <View style={styles.itemBody}>
              <View style={styles.itemMetaRow}>
                {item.timeSlot ? <Text style={styles.timePill}>{item.timeSlot}</Text> : null}
                <View style={[styles.subjectChip, { backgroundColor: tone.softBg }]}>
                  <Text style={[styles.subjectText, { color: tone.color }]}>{subject.shortLabel}</Text>
                </View>
                {item.recurring ? <Text style={styles.metaMuted}>Haftalık</Text> : null}
              </View>
              <Text style={[styles.topicText, item.done && styles.topicDone]}>{item.topic}</Text>
              <Text style={styles.metaMuted}>
                {item.targetMinutes} dk · {item.targetQuestions} soru
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.topic} kronometre`}
              onPress={() => onStartTimer(item)}
              style={styles.iconAction}
            >
              <Ionicons name="timer-outline" size={20} color={mobileTheme.colors.primaryDeep} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.topic} planını sil`}
              onPress={() => onDelete(item.id)}
              style={styles.iconAction}
            >
              <Ionicons name="trash-outline" size={18} color={mobileTheme.colors.textMuted} />
            </Pressable>
          </Card>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  weekCard: { padding: 8 },
  weekRow: { flexDirection: "row", gap: 4 },
  dayTab: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    gap: 2,
  },
  dayTabSelected: { backgroundColor: mobileTheme.colors.primary },
  dayLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontWeight: "600" },
  dayLabelSelected: { color: mobileTheme.colors.onPrimary },
  dayCount: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  dayCountSelected: { color: mobileTheme.colors.onPrimary },
  daySummary: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  sections: { gap: mobileTheme.spacing.md },
  group: { gap: 10 },
  groupTitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontWeight: "700" },
  itemCard: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 10, paddingHorizontal: 10 },
  itemDone: { opacity: 0.7 },
  iconAction: {
    minWidth: mobileTheme.touchTarget.min,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
  itemBody: { flex: 1, gap: 4 },
  itemMetaRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  timePill: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  subjectChip: { borderRadius: mobileTheme.radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  subjectText: { ...mobileTheme.type.caption, fontWeight: "700" },
  topicText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  topicDone: { textDecorationLine: "line-through", color: mobileTheme.colors.textSecondary },
  metaMuted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  emptyCard: { gap: mobileTheme.spacing.sm, alignItems: "flex-start" },
  emptyTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  emptyText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.8 },
}));
