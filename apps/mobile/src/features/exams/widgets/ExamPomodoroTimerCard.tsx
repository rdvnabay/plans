import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type TimerMode = "25" | "50" | "15";

/**
 * Pomodoro Odaklanma Zamanlayıcısı: 25 dk / 50 dk odak modları,
 * interaktif geri sayım, seans takip sayaçları ve mola kontrolleri.
 */
export function ExamPomodoroTimerCard() {
  const [mode, setMode] = useState<TimerMode>("25");
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(4);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setCompletedSessions(s => s + 1);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsLeft]);

  const selectMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    const mins = newMode === "25" ? 25 : newMode === "50" ? 50 : 15;
    setSecondsLeft(mins * 60);
  };

  const toggleTimer = () => {
    setIsRunning(prev => !prev);
  };

  const resetTimer = () => {
    setIsRunning(false);
    const mins = mode === "25" ? 25 : mode === "50" ? 50 : 15;
    setSecondsLeft(mins * 60);
  };

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const totalModeSecs = (mode === "25" ? 25 : mode === "50" ? 50 : 15) * 60;
  const progressPercent = Math.round(((totalModeSecs - secondsLeft) / totalModeSecs) * 100);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Mod Seçimi */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="timer-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Odaklanma Zamanlayıcısı</Text>
            <Text style={styles.cardSubtitle}>Pomodoro çalışma tekniği</Text>
          </View>
        </View>

        <View style={styles.streakBadge}>
          <Ionicons name="flame" size={14} color={mobileTheme.colors.accent} />
          <Text style={styles.streakText}>{completedSessions}/6 Seans</Text>
        </View>
      </View>

      {/* Süre Modları */}
      <View style={styles.modeRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="25 dakika standart seans"
          onPress={() => selectMode("25")}
          style={[styles.modeChip, mode === "25" && styles.modeChipActive]}
        >
          <Text style={[styles.modeChipText, mode === "25" && styles.modeChipTextActive]}>25 dk (Klasik)</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="50 dakika derin odak seansı"
          onPress={() => selectMode("50")}
          style={[styles.modeChip, mode === "50" && styles.modeChipActive]}
        >
          <Text style={[styles.modeChipText, mode === "50" && styles.modeChipTextActive]}>50 dk (Derin Odak)</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="15 dakika mola"
          onPress={() => selectMode("15")}
          style={[styles.modeChip, mode === "15" && styles.modeChipActive]}
        >
          <Text style={[styles.modeChipText, mode === "15" && styles.modeChipTextActive]}>15 dk (Mola)</Text>
        </Pressable>
      </View>

      {/* Büyük Zamanlayıcı Alanı */}
      <View style={styles.timerDisplayWrap}>
        <View style={styles.timerCenter}>
          <Text style={styles.timerDigits}>{formatTime(secondsLeft)}</Text>
          <Text style={styles.timerStatus}>
            {isRunning ? "Odaklanma Sürüyor..." : secondsLeft === 0 ? "Tebrikler! Seans Tamamlandı" : "Başlamaya Hazır"}
          </Text>
        </View>

        {/* İlerleme Çizgisi */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>

      {/* Kontrol Butonları */}
      <View style={styles.actionRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isRunning ? "Zamanlayıcıyı duraklat" : "Zamanlayıcıyı başlat"}
          onPress={toggleTimer}
          style={[styles.mainButton, isRunning ? styles.pauseButton : styles.startButton]}
        >
          <Ionicons
            name={isRunning ? "pause" : "play"}
            size={18}
            color={isRunning ? mobileTheme.colors.primary : mobileTheme.colors.onPrimary}
          />
          <Text style={[styles.mainButtonText, isRunning ? styles.pauseButtonText : styles.startButtonText]}>
            {isRunning ? "Duraklat" : "Odaklanmaya Başla"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zamanlayıcıyı sıfırla"
          onPress={resetTimer}
          style={styles.resetButton}
        >
          <Ionicons name="refresh-outline" size={18} color={mobileTheme.colors.textSecondary} />
        </Pressable>
      </View>

      {/* Alt Bilgi İpuçları */}
      <View style={styles.footerNote}>
        <Ionicons name="bulb-outline" size={14} color={mobileTheme.colors.textMuted} />
        <Text style={styles.footerText}>
          Bildirimleri sessize alarak tek bir konuya 25 dakika odaklanmak verimliliği %40 artırır.
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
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
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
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
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  streakText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.onAccent,
  },
  modeRow: {
    flexDirection: "row",
    gap: 8,
  },
  modeChip: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  modeChipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  modeChipText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  modeChipTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  timerDisplayWrap: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 12,
  },
  timerCenter: {
    alignItems: "center",
    gap: 4,
  },
  timerDigits: {
    ...mobileTheme.type.display,
    fontSize: 48,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    letterSpacing: 2,
  },
  timerStatus: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  progressTrack: {
    width: "100%",
    height: 6,
    backgroundColor: mobileTheme.colors.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 3,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  mainButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: mobileTheme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  startButton: {
    backgroundColor: mobileTheme.colors.primary,
  },
  pauseButton: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
  },
  mainButtonText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
  },
  startButtonText: {
    color: mobileTheme.colors.onPrimary,
  },
  pauseButtonText: {
    color: mobileTheme.colors.primary,
  },
  resetButton: {
    width: 48,
    height: 48,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  footerNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 2,
  },
  footerText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    flex: 1,
  },
}));
