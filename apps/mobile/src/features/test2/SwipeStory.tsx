import { useRef, useState, type ComponentRef } from "react";
import { ScrollView, Text, View } from "react-native";
import { favorites } from "@/features/test2/entryKit";
import {
  AmountChoices,
  buildEntry,
  ItemChoices,
  STORY_STEPS,
  StoryBars,
  StoryHeader,
  useLastAdded,
  WhenChoices,
  type StoryDraft,
  type StoryEntryProps,
} from "@/features/test2/storyKit";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Varyasyon · Kaydırmalı sayfalar: hikâyenin her sorusu yatay bir sayfa; seçince sonraki sayfaya kayar, sağa
 * kaydırarak (ya da geri düğmesiyle) önceki soruya dönülür. Yanıtlanmamış soruların ilerisine kaydırılamaz.
 * Esin: hikâyelerde ve uygulama tanıtım ekranlarında sayfa sayfa ilerleme.
 */
export function SwipeStory(props: StoryEntryProps) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState<StoryDraft | null>(null);
  const { lastAdded, record, clear, doneLine } = useLastAdded(props);
  const reachable = draft?.amount ? 2 : draft ? 1 : 0;

  const go = (index: number) => {
    setPage(index);
    scroller.current?.scrollTo({ x: index * width, animated: true });
  };

  return (
    <View style={styles.stack} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      <StoryBars step={page} />
      {lastAdded && page === 0 ? doneLine : null}
      {width > 0 ? (
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={event => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            if (index > reachable) go(reachable);
            else setPage(index);
          }}
        >
          {STORY_STEPS.map((title, index) => (
            <View
              key={title}
              style={[styles.page, { width }]}
              accessibilityElementsHidden={index !== page}
              importantForAccessibility={index === page ? "auto" : "no-hide-descendants"}
            >
              <StoryHeader step={index} draft={draft} onBack={() => go(index - 1)} />
              {index === 0 ? (
                <ItemChoices
                  wrap
                  selected={draft?.item}
                  onSelect={next => {
                    setDraft({ ...next, amount: favorites.find(item => item.item === next.item)?.amount });
                    clear();
                    go(1);
                  }}
                />
              ) : index === 1 && draft ? (
                // Sayfa hep takılı kaldığı için alan değişince özel miktar sıfırlansın.
                <AmountChoices
                  key={draft.area}
                  wrap
                  area={draft.area}
                  selected={draft.amount}
                  onSelect={amount => {
                    setDraft({ ...draft, amount });
                    go(2);
                  }}
                />
              ) : index === 2 && draft?.amount ? (
                <WhenChoices
                  wrap
                  onSelect={option => {
                    const amount = draft.amount;
                    if (!amount) return;
                    record(buildEntry({ ...draft, amount }, option));
                    setDraft(null);
                    go(0);
                  }}
                />
              ) : (
                <Text style={styles.hint}>Önce önceki soruyu yanıtla.</Text>
              )}
            </View>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 8 },
  page: { gap: 4 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
