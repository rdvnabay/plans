import { Pressable, Text, View } from "react-native";
import { formatDuration, formatTarget, parseClock, type PlanBlock } from "@personalhub/shared";
import { FocusSession, type FocusSessionProps } from "@/features/today/FocusSession";
import { mobileTheme, themedStyles } from "@/theme";

type FocusCardProps = Omit<FocusSessionProps, "block" | "onChooseMode" | "onStartBreak" | "onContinue"> & {
  onChooseMode?: FocusSessionProps["onChooseMode"];
  onStartBreak?: FocusSessionProps["onStartBreak"];
  onContinue?: FocusSessionProps["onContinue"];
  /** Süren (ya da duraklatılmış) saatli plan; odak sayacıyla gösterilir. */
  current?: PlanBlock;
  next?: PlanBlock;
  /** Tamamlanmamış ilk "gün içinde" planı. */
  anytime?: PlanBlock;
  nowMinutes: number;
  hasBlocks: boolean;
  onComplete: (block: PlanBlock) => void;
  onPlan: () => void;
  onOpenPlan: () => void;
  onPlanTomorrow: () => void;
};

/** Bugün ekranının odağı: "Şimdi ne yapmalıyım?" sorusunun tek kart cevabı. */
export function FocusCard({
  current,
  next,
  anytime,
  nowMinutes,
  hasBlocks,
  dateKey,
  timer,
  onPause,
  onResume,
  onFinish,
  onChooseMode,
  onStartBreak,
  onContinue,
  onExtend,
  onMoveToTomorrow,
  onComplete,
  onPlan,
  onOpenPlan,
  onPlanTomorrow,
}: FocusCardProps) {
  if (current) {
    return (
      <FocusSession
        block={current}
        dateKey={dateKey}
        timer={timer}
        onPause={onPause}
        onResume={onResume}
        onFinish={onFinish}
        onChooseMode={onChooseMode}
        onStartBreak={onStartBreak}
        onContinue={onContinue}
        onExtend={onExtend}
        onMoveToTomorrow={onMoveToTomorrow}
      />
    );
  }

  // Sıradaki saatli plan bir saatten uzak ve yapılacak bir "gün içinde" planı varsa önce o gösterilir.
  const nextStartsIn = next ? (parseClock(next.start) ?? nowMinutes) - nowMinutes : Infinity;
  if (next && (!anytime || nextStartsIn <= 60)) {
    const startsIn = nextStartsIn;
    return (
      <View style={styles.card}>
        <Text style={styles.eyebrow}>SIRADAKİ · {next.start}</Text>
        <Text numberOfLines={2} style={styles.title}>
          {next.title}
        </Text>
        <Text style={styles.meta}>
          {formatDuration(startsIn)} sonra başlıyor · {next.target ? formatTarget(next.target) : next.category}
        </Text>
        <CardAction label="Planı gör" onPress={onOpenPlan} />
        {onChooseMode ? <CardAction label="Odak yöntemi seç" onPress={() => onChooseMode(next, 0)} /> : null}
      </View>
    );
  }

  if (anytime) {
    return (
      <View style={styles.card}>
        <Text style={styles.eyebrow}>GÜN İÇİNDE</Text>
        <Text numberOfLines={2} style={styles.title}>
          {anytime.title}
        </Text>
        <Text style={styles.meta}>{anytime.target ? `Hedef: ${formatTarget(anytime.target)}` : anytime.category}</Text>
        <CardAction label="Tamamladım" onPress={() => onComplete(anytime)} />
        {onChooseMode ? <CardAction label="Odak yöntemi seç" onPress={() => onChooseMode(anytime, 0)} /> : null}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>{hasBlocks ? "BUGÜN TAMAM" : "BAŞLAYALIM"}</Text>
      <Text style={styles.title}>{hasBlocks ? "Bugünün planlarını bitirdin" : "Gününü planla"}</Text>
      <Text style={styles.meta}>
        {hasBlocks ? "Yarın için bir plan ekleyerek güne hazır başla." : "Ne yapacağını ve hedefini seç; gerisi kolay."}
      </Text>
      <CardAction label={hasBlocks ? "Yarını planla" : "Plan ekle"} onPress={hasBlocks ? onPlanTomorrow : onPlan} />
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

const styles = themedStyles(() => ({
  card: {
    gap: 10,
    padding: 20,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.primaryDeep,
    ...mobileTheme.shadow.card,
  },
  eyebrow: { ...mobileTheme.type.caption, color: mobileTheme.colors.accentSoft, letterSpacing: 1 },
  title: { ...mobileTheme.type.title, color: mobileTheme.colors.onPrimary },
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
}));
