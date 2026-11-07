import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type ActiveFocusProps = {
  currentTitle?: string;
  currentArea?: string;
  timeRange?: string;
  nextTitle?: string;
};

/**
 * Aktif Odaklanma Kartı:
 * Canlı çalışan odak bloğu, geri sayım/kronometre ve tek tıkla tamamlama.
 */
export function TodayActiveFocusCard({
  currentTitle = "TYT Matematik Problem Çözümü",
  currentArea = "Sınav Hazırlığı",
  timeRange = "09:30 - 10:45",
  nextTitle = "İngilizce Kelime & Okuma Pratiği (11:00)",
}: ActiveFocusProps) {
  const [seconds, setSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isRunning && seconds > 0) {
      interval = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsCompleted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, seconds]);

  const toggleRun = () => setIsRunning(prev => !prev);

  const addTime = (mins: number) => {
    setSeconds(prev => prev + mins * 60);
    setIsCompleted(false);
  };

  const markComplete = () => {
    setIsRunning(false);
    setIsCompleted(true);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.pulseDot}>
            <View style={[styles.innerDot, isRunning && styles.innerDotActive]} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Şu Anki Odak</Text>
            <Text style={styles.cardSubtitle}>{timeRange}</Text>
          </View>
        </View>

        <View style={styles.areaBadge}>
          <Text style={styles.areaBadgeText}>{currentArea}</Text>
        </View>
      </View>

      {/* Görev Başlığı & Sayaç Alanı */}
      <View style={styles.focusBanner}>
        <View style={styles.taskInfo}>
          <Text style={[styles.taskTitle, isCompleted && styles.taskTitleDone]} numberOfLines={2}>
            {currentTitle}
          </Text>
          <Text style={styles.taskStatusText}>
            {isCompleted
              ? "Tamamlandı! Harika iş çıkardın 🎉"
              : isRunning
                ? "Odaklanma oturumu aktif"
                : "Başlatılmayı bekliyor"}
          </Text>
        </View>

        <View style={styles.timerBox}>
          <Text style={styles.timerDigits}>{formatTimer(seconds)}</Text>
          <Text style={styles.timerLabel}>Kalan Süre</Text>
        </View>
      </View>

      {/* Kontrol Butonları */}
      <View style={styles.controlsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isRunning ? "Sayacı duraklat" : "Odaklanmayı başlat"}
          onPress={toggleRun}
          style={[styles.primaryBtn, isRunning ? styles.pauseBtn : styles.startBtn]}
        >
          <Ionicons
            name={isRunning ? "pause" : "play"}
            size={18}
            color={isRunning ? mobileTheme.colors.primary : mobileTheme.colors.onPrimary}
          />
          <Text style={[styles.primaryBtnText, isRunning ? styles.pauseBtnText : styles.startBtnText]}>
            {isRunning ? "Duraklat" : "Başlat"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Görevi tamamlandı olarak işaretle"
          onPress={markComplete}
          style={styles.doneBtn}
        >
          <Ionicons name="checkmark-done" size={18} color={mobileTheme.colors.success} />
          <Text style={styles.doneBtnText}>Tamamla</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Süreyi 15 dakika uzat"
          onPress={() => addTime(15)}
          style={styles.extendBtn}
        >
          <Ionicons name="add" size={16} color={mobileTheme.colors.textSecondary} />
          <Text style={styles.extendBtnText}>+15 dk</Text>
        </Pressable>
      </View>

      {/* Sıradaki Plan İpucu */}
      {nextTitle && (
        <View style={styles.nextPlanRow}>
          <Ionicons name="arrow-forward-circle-outline" size={16} color={mobileTheme.colors.textMuted} />
          <Text style={styles.nextPlanText} numberOfLines={1}>
            <Text style={styles.nextPlanLabel}>Sırada: </Text>
            {nextTitle}
          </Text>
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  pulseDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  innerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.textMuted,
  },
  innerDotActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  areaBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  areaBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  focusBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  taskInfo: {
    flex: 1,
    gap: 4,
  },
  taskTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  taskTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  taskStatusText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  timerBox: {
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  timerDigits: {
    ...mobileTheme.type.display,
    fontSize: 22,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  timerLabel: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  primaryBtn: {
    flex: 1.4,
    minHeight: 48,
    borderRadius: mobileTheme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  startBtn: {
    backgroundColor: mobileTheme.colors.primary,
  },
  pauseBtn: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  primaryBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
  },
  startBtnText: {
    color: mobileTheme.colors.onPrimary,
  },
  pauseBtnText: {
    color: mobileTheme.colors.primary,
  },
  doneBtn: {
    flex: 1.2,
    minHeight: 48,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  doneBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.success,
  },
  extendBtn: {
    minHeight: 48,
    minWidth: 48,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  extendBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  nextPlanRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
  },
  nextPlanLabel: {
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  nextPlanText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
}));
