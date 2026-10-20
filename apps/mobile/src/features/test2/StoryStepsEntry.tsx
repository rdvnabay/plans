import { useState } from "react";
import { View } from "react-native";
import { favorites } from "@/features/test2/entryKit";
import {
  AmountChoices,
  buildEntry,
  ItemChoices,
  StoryBars,
  StoryHeader,
  useLastAdded,
  WhenChoices,
  type StoryDraft,
  type StoryEntryProps,
} from "@/features/test2/storyKit";
import { themedStyles } from "@/theme";

/**
 * Tasarım B · Hikâye (kompakt): her adımda tek soru, seçenekler tek satırlık yatay şeritte; dokununca sonraki
 * adıma geçer. Kayıttan sonra tam ekran onay yerine tek satır "Geri al" gelir ve ilk soru hemen hazırdır;
 * art arda kayıt girmek için ekstra dokunuş gerekmez. Öğenin her zamanki miktarı ikinci adımda seçili gelir.
 */
export function StoryStepsEntry(props: StoryEntryProps) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<StoryDraft | null>(null);
  const { lastAdded, record, clear, doneLine } = useLastAdded(props);
  const usualAmount = draft ? favorites.find(item => item.item === draft.item)?.amount : undefined;

  return (
    <View style={styles.stack}>
      <StoryBars step={step} />
      {lastAdded && step === 0 ? (
        doneLine
      ) : (
        <StoryHeader step={step} draft={draft} onBack={() => setStep(value => value - 1)} />
      )}

      {step === 0 ? (
        <ItemChoices
          selected={draft?.item}
          onSelect={next => {
            clear();
            setDraft(next);
            setStep(1);
          }}
        />
      ) : step === 1 && draft ? (
        <AmountChoices
          area={draft.area}
          selected={draft.amount ?? usualAmount}
          onSelect={amount => {
            setDraft({ ...draft, amount });
            setStep(2);
          }}
        />
      ) : draft?.amount ? (
        <WhenChoices
          onSelect={option => {
            const amount = draft.amount;
            if (!amount) return;
            record(buildEntry({ ...draft, amount }, option));
            setDraft(null);
            setStep(0);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 8 },
}));
