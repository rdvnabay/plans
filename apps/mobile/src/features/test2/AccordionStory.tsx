import { useState, type ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { areaMeta, favorites } from "@/features/test2/entryKit";
import {
  AmountChoices,
  buildEntry,
  ItemChoices,
  STORY_STEPS,
  useLastAdded,
  WhenChoices,
  type StoryDraft,
  type StoryEntryProps,
} from "@/features/test2/storyKit";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Varyasyon · Akordeon: üç soru alt alta durur; yanıtlanan soru tek satırlık özete kapanır, sıradaki açılır.
 * Hangi adımda olduğun ve ne seçtiğin hep görünür; özete dokununca o soru yeniden açılır. Esin: çok adımlı
 * formlarda aşamalı açılım (progressive disclosure), ödeme sayfalarındaki adım kartları.
 */
export function AccordionStory(props: StoryEntryProps) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<StoryDraft | null>(null);
  const { record, clear, doneLine } = useLastAdded(props);
  const unit = draft ? areaMeta(draft.area).unit : "";

  const answers = [draft?.item, draft?.amount ? `${draft.amount} ${unit}` : undefined, undefined];
  /** Bir soru, öncekilerin hepsi yanıtlıysa açılabilir. */
  const reachable = [true, Boolean(draft), Boolean(draft?.amount)];

  const body = (index: number): ReactNode => {
    if (index === 0) {
      return (
        <ItemChoices
          selected={draft?.item}
          onSelect={next => {
            const usual = favorites.find(item => item.item === next.item)?.amount;
            setDraft({ ...next, amount: next.item === draft?.item ? draft.amount : usual });
            clear();
            setStep(1);
          }}
        />
      );
    }
    if (index === 1 && draft) {
      return (
        <AmountChoices
          key={draft.area}
          area={draft.area}
          selected={draft.amount}
          onSelect={amount => {
            setDraft({ ...draft, amount });
            setStep(2);
          }}
        />
      );
    }
    if (index === 2 && draft?.amount) {
      const amount = draft.amount;
      return (
        <WhenChoices
          onSelect={option => {
            record(buildEntry({ ...draft, amount }, option));
            setDraft(null);
            setStep(0);
          }}
        />
      );
    }
    return null;
  };

  return (
    <View style={styles.stack}>
      {doneLine}
      {STORY_STEPS.map((title, index) => {
        const active = index === step;
        const answer = answers[index];
        const locked = !reachable[index];
        return (
          <View key={title} style={[styles.section, active && styles.sectionActive]}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: active, disabled: locked || active }}
              accessibilityLabel={answer ? `${title} ${answer}, değiştir` : title}
              accessibilityHint={locked ? "Önce önceki soruyu yanıtla" : undefined}
              disabled={locked || active}
              onPress={() => setStep(index)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={[styles.dot, answer && !active ? styles.dotDone : null, active && styles.dotActive]}>
                {answer && !active ? (
                  <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onPrimary} />
                ) : (
                  <Text style={[styles.dotText, active && styles.dotTextActive]}>{index + 1}</Text>
                )}
              </View>
              <Text style={[styles.title, locked && styles.muted]}>{title}</Text>
              {answer && !active ? (
                <Text numberOfLines={1} style={styles.answer}>
                  {answer}
                </Text>
              ) : locked ? (
                <Text style={styles.answer}>Önce önceki soru</Text>
              ) : null}
            </Pressable>
            {active ? body(index) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 6 },
  section: { gap: 4, paddingHorizontal: 10, borderRadius: mobileTheme.radius.md },
  sectionActive: { paddingBottom: 8, backgroundColor: mobileTheme.colors.surfaceRaised },
  row: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: mobileTheme.touchTarget.min },
  pressed: { opacity: 0.7 },
  dot: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  dotActive: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  dotDone: { borderColor: mobileTheme.colors.success, backgroundColor: mobileTheme.colors.success },
  dotText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  dotTextActive: { color: mobileTheme.colors.primaryDeep },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  muted: { color: mobileTheme.colors.textMuted },
  answer: { ...mobileTheme.type.label, flex: 1, textAlign: "right", color: mobileTheme.colors.textSecondary },
}));
