import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatDuration, parseClock, type PlanBlock } from "@personalhub/shared";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme } from "@/theme";

type FocusCardProps = {
  current?: PlanBlock;
  next?: PlanBlock;
  nowMinutes: number;
  hasBlocks: boolean;
  onComplete: (block: PlanBlock) => void;
  onPlan: () => void;
  onOpenPlan: () => void;
};

/** Bugün ekranının odağı: "Şimdi ne yapmalıyım?" sorusunun tek kart cevabı. */
export function FocusCard({ current, next, nowMinutes, hasBlocks, onComplete, onPlan, onOpenPlan }: FocusCardProps) {
  if (current) {
    const start = parseClock(current.start) ?? nowMinutes;
    const end = parseClock(current.end) ?? nowMinutes;
    const progress = end > start ? (nowMinutes - start) / (end - start) : 0;
    return (
      <View style={styles.card}>
        <Text style={styles.eyebrow}>ŞU AN</Text>
        <Text numberOfLines={2} style={styles.title}>
          {current.title}
        </Text>
        <Text style={styles.meta}>
          {current.start}–{current.end} · {formatDuration(Math.max(0, end - nowMinutes))} kaldı
        </Text>
        <ProgressBar
          value={progress}
          label={`${current.title} ilerlemesi`}
          color={mobileTheme.colors.accent}
          trackColor="rgba(255,255,255,0.18)"
        />
        <CardAction label="Tamamladım" onPress={() => onComplete(current)} />
      </View>
    );
  }

  if (next) {
    const startsIn = (parseClock(next.start) ?? nowMinutes) - nowMinutes;
    return (
      <View style={styles.card}>
        <Text style={styles.eyebrow}>SIRADAKİ · {next.start}</Text>
        <Text numberOfLines={2} style={styles.title}>
          {next.title}
        </Text>
        <Text style={styles.meta}>
          {formatDuration(startsIn)} sonra başlıyor · {next.category}
        </Text>
        <CardAction label="Planı gör" onPress={onOpenPlan} />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>{hasBlocks ? "BUGÜN TAMAM" : "BAŞLAYALIM"}</Text>
      <Text style={styles.title}>{hasBlocks ? "Bugünün bloklarını bitirdin" : "Gününü planla"}</Text>
      <Text style={styles.meta}>
        {hasBlocks ? "Yarın için bir blok ekleyerek güne hazır başla." : "Ne yapacağını ve ne zaman yapacağını yaz; gerisi kolay."}
      </Text>
      <CardAction label={hasBlocks ? "Yarını planla" : "Blok ekle"} onPress={hasBlocks ? onOpenPlan : onPlan} />
    </View>
  );
}

function CardAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}
    >
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    padding: 20,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.primaryDeep,
    ...mobileTheme.shadow.card,
  },
  eyebrow: { ...mobileTheme.type.caption, color: mobileTheme.colors.accentSoft, letterSpacing: 1 },
  title: { ...mobileTheme.type.title, color: "#FFFFFF" },
  meta: { ...mobileTheme.type.body, color: mobileTheme.colors.accentSoft },
  action: {
    alignSelf: "flex-start",
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    marginTop: 6,
    paddingHorizontal: 20,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.accent,
  },
  actionText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.primaryDeep },
  pressed: { opacity: 0.85 },
});
