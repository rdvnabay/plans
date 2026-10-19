import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { areaMeta, newId, uniqueFavorites as unique, type Entry, type EntryArea } from "@/features/test2/entryKit";
import { mobileTheme, themedStyles } from "@/theme";

type Message = { id: string; from: "app" | "me"; text: string };
type Draft = { area: EntryArea; item: string; amount?: number };

const WHEN = [
  { label: "Az önce yaptım", mode: "log" },
  { label: "Bu akşam", mode: "plan", when: "Bugün 20:00" },
  { label: "Yarın", mode: "plan", when: "Yarın gün içinde" },
] as const;

const first: Message = { id: "start", from: "app", text: "Bugün ne yaptın ya da ne yapacaksın?" };

/**
 * Tasarım F · Sohbet (mesajlaşma uygulamalarındaki hazır yanıtlar): uygulama tek soru sorar, kullanıcı
 * altta çıkan hazır yanıtlardan birine dokunur. Klavye gerekmez; geçmiş mesaj olarak yukarıda kalır.
 */
export function ChatEntry({ onAdd }: { onAdd: (entry: Entry) => void }) {
  const [messages, setMessages] = useState<Message[]>([first]);
  const [draft, setDraft] = useState<Draft | null>(null);

  const say = (mine: string, reply: string) =>
    setMessages(previous => [...previous, { id: newId(), from: "me", text: mine }, { id: newId(), from: "app", text: reply }]);

  const replies: { label: string; onPress: () => void }[] = !draft
    ? unique.map(item => ({
        label: item.item,
        onPress: () => {
          setDraft({ area: item.area, item: item.item });
          say(item.item, `Güzel. Ne kadar? (${areaMeta(item.area).unit})`);
        },
      }))
    : draft.amount === undefined
      ? areaMeta(draft.area).presets.map(value => ({
          label: `${value} ${areaMeta(draft.area).unit}`,
          onPress: () => {
            setDraft({ ...draft, amount: value });
            say(`${value} ${areaMeta(draft.area).unit}`, "Ne zaman?");
          },
        }))
      : WHEN.map(option => ({
          label: option.label,
          onPress: () => {
            const amount = draft.amount ?? 0;
            const unit = areaMeta(draft.area).unit;
            onAdd({ id: newId(), mode: option.mode, area: draft.area, item: draft.item, amount, unit, when: "when" in option ? option.when : undefined });
            setDraft(null);
            say(
              option.label,
              option.mode === "log"
                ? `Kaydettim: ${draft.item} · ${amount} ${unit}. Başka bir şey?`
                : `Plana ekledim: ${draft.item} · ${amount} ${unit}, ${option.label.toLocaleLowerCase("tr-TR")}. Başka?`,
            );
          },
        }));

  return (
    <View style={styles.stack}>
      <View style={styles.thread} accessibilityLiveRegion="polite">
        {messages.slice(-6).map(message => (
          <View key={message.id} style={[styles.bubble, message.from === "me" ? styles.mine : styles.theirs]}>
            <Text style={[styles.bubbleText, message.from === "me" && styles.mineText]}>{message.text}</Text>
          </View>
        ))}
      </View>
      <View style={styles.replies}>
        {replies.map(reply => (
          <Pressable key={reply.label} accessibilityRole="button" onPress={reply.onPress} style={({ pressed }) => [styles.reply, pressed && styles.pressed]}>
            <Text style={styles.replyText}>{reply.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 14 },
  thread: { gap: 8 },
  bubble: { maxWidth: "82%", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  theirs: { alignSelf: "flex-start", borderBottomLeftRadius: 6, backgroundColor: mobileTheme.colors.surfaceRaised },
  mine: { alignSelf: "flex-end", borderBottomRightRadius: 6, backgroundColor: mobileTheme.colors.primary },
  bubbleText: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
  mineText: { color: mobileTheme.colors.onPrimary },
  replies: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 },
  reply: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
  },
  pressed: { backgroundColor: mobileTheme.colors.primarySoft },
  replyText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
}));
