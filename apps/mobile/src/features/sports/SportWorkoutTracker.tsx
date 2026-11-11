import { useCallback, useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useRecordSportSession } from "@/features/sports/api";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";

type ExerciseType = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const EXERCISES: readonly ExerciseType[] = [
  { id: "pushup", label: "Şınav", icon: "fitness" },
  { id: "pullup", label: "Barfiks", icon: "body" },
  { id: "weights", label: "Ağırlık", icon: "barbell" },
  { id: "dips", label: "Dips", icon: "flash" },
] as const;

const REST_PRESETS = [30, 45, 60, 90, 120] as const;

type CompletedSet = {
  setNumber: number;
  targetReps: number;
  actualReps: number;
  restDurationSeconds: number;
  isRecord?: boolean;
};

type WorkoutPhase = "idle" | "work" | "rest" | "finished";

export function SportWorkoutTracker() {
  const { hapticsEnabled } = useMobilePreferences();
  const recordSession = useRecordSportSession();

  // Egzersiz ve temel yapılandırma
  const [selectedExercise, setSelectedExercise] = useState<ExerciseType>(EXERCISES[0]!);
  const [totalSets, setTotalSets] = useState(4);
  const [defaultRestSeconds, setDefaultRestSeconds] = useState(60);

  // Canlı Antrenman Durumu
  const [phase, setPhase] = useState<WorkoutPhase>("idle");
  const [currentSet, setCurrentSet] = useState(1);
  const [currentTargetReps, setCurrentTargetReps] = useState(15);
  const [completedSets, setCompletedSets] = useState<CompletedSet[]>([]);

  // Dinlenme Sayacı
  const [remainingRest, setRemainingRest] = useState(60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Bildirim / Haptics yardımcıları
  const triggerTick = useCallback(() => {
    if (hapticsEnabled) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    }
  }, [hapticsEnabled]);

  const triggerCompletionHaptic = useCallback(() => {
    if (hapticsEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
  }, [hapticsEnabled]);

  // Sayaç temizleme ve döngüsü
  const clearCurrentTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (phase === "rest" && isTimerRunning) {
      timerRef.current = setInterval(() => {
        setRemainingRest(prev => {
          if (prev <= 1) {
            clearCurrentTimer();
            setIsTimerRunning(false);
            triggerCompletionHaptic();
            // Süre bittiğinde sıradaki çalışma evresine geç
            setPhase("work");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearCurrentTimer();
    }

    return () => clearCurrentTimer();
  }, [phase, isTimerRunning, clearCurrentTimer, triggerCompletionHaptic]);

  // Antrenmanı Başlat
  const handleStartWorkout = () => {
    triggerTick();
    setCompletedSets([]);
    setCurrentSet(1);
    setCurrentTargetReps(15);
    setRemainingRest(defaultRestSeconds);
    setPhase("work");
  };

  // Antrenmanı Sıfırla / Başa Al
  const handleResetWorkout = () => {
    clearCurrentTimer();
    setPhase("idle");
    setCurrentSet(1);
    setCompletedSets([]);
    setIsTimerRunning(false);
  };

  // Seti Tamamla ve Dinlenmeye Geç
  const handleCompleteSet = (actualReps: number) => {
    triggerTick();
    const isRecord = actualReps > currentTargetReps;
    const newSet: CompletedSet = {
      setNumber: currentSet,
      targetReps: currentTargetReps,
      actualReps,
      restDurationSeconds: defaultRestSeconds,
      isRecord,
    };

    const updated = [...completedSets, newSet];
    setCompletedSets(updated);

    if (currentSet >= totalSets) {
      // Tüm setler bitti
      triggerCompletionHaptic();
      setPhase("finished");
    } else {
      // Dinlenme evresini başlat
      setCurrentSet(prev => prev + 1);
      setRemainingRest(defaultRestSeconds);
      setIsTimerRunning(true);
      setPhase("rest");
    }
  };

  // Dinlenmeyi Erken Bitirip Çalışmaya Başla
  const handleSkipRest = () => {
    triggerTick();
    clearCurrentTimer();
    setIsTimerRunning(false);
    setPhase("work");
  };

  // Sayaç Süresi Ekle / Azalt
  const handleAdjustRestTime = (seconds: number) => {
    triggerTick();
    setRemainingRest(prev => Math.max(5, prev + seconds));
  };

  // Sıradaki Setin Hedefini Değiştirme (Anlık / Rekor denemesi)
  const handleAdjustNextTarget = (delta: number) => {
    triggerTick();
    setCurrentTargetReps(prev => Math.max(1, prev + delta));
  };

  // Son Seti Geri Al
  const handleUndoLastSet = () => {
    if (completedSets.length === 0) return;
    triggerTick();
    clearCurrentTimer();
    const last = completedSets[completedSets.length - 1];
    setCompletedSets(prev => prev.slice(0, -1));
    if (last) {
      setCurrentSet(last.setNumber);
      setCurrentTargetReps(last.targetReps);
    }
    setPhase("work");
  };

  // Günlüğe Kaydet
  const handleSaveToJournal = () => {
    const totalReps = completedSets.reduce((acc, s) => acc + s.actualReps, 0);
    const estimatedMinutes = Math.max(5, Math.round((completedSets.length * defaultRestSeconds + totalReps * 3) / 60));

    recordSession.mutate(
      {
        branch: selectedExercise.label,
        durationMinutes: estimatedMinutes,
        notes: `${totalSets} set ${selectedExercise.label}: Toplam ${totalReps} tekrar tamamlandı.`,
        sessionDate: new Date().toISOString(),
      },
      {
        onSuccess: () => {
          triggerCompletionHaptic();
          handleResetWorkout();
        },
      }
    );
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <View style={styles.container}>
      {/* 1. Egzersiz Seçici */}
      <Card>
        <View style={styles.cardHeader}>
          <Ionicons name="barbell-outline" size={20} color={mobileTheme.colors.primary} />
          <Text style={styles.cardTitle}>Egzersiz Türü</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Dinamik Sayaç</Text>
          </View>
        </View>

        <View style={styles.chipRow}>
          {EXERCISES.map(exercise => (
            <Chip
              key={exercise.id}
              label={exercise.label}
              icon={exercise.icon}
              selected={selectedExercise.id === exercise.id}
              disabled={phase !== "idle"}
              onPress={() => setSelectedExercise(exercise)}
            />
          ))}
        </View>
      </Card>

      {/* 2. Hazırlık ve Yapılandırma Ekranı (phase === 'idle') */}
      {phase === "idle" ? (
        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="settings-outline" size={20} color={mobileTheme.colors.primary} />
            <Text style={styles.cardTitle}>Set ve Dinlenme Planı</Text>
          </View>

          {/* Toplam Set Sayısı */}
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Hedef Set Sayısı</Text>
              <Text style={styles.settingHint}>Yapılacak toplam set</Text>
            </View>
            <View style={styles.stepperContainer}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Set azalt"
                onPress={() => setTotalSets(prev => Math.max(1, prev - 1))}
                style={styles.stepperButton}
              >
                <Ionicons name="remove" size={18} color={mobileTheme.colors.text} />
              </Pressable>
              <Text style={styles.stepperValue}>{totalSets}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Set artır"
                onPress={() => setTotalSets(prev => Math.min(20, prev + 1))}
                style={styles.stepperButton}
              >
                <Ionicons name="add" size={18} color={mobileTheme.colors.text} />
              </Pressable>
            </View>
          </View>

          {/* Başlangıç Hedef Tekrar */}
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Set Başı Hedef Tekrar</Text>
              <Text style={styles.settingHint}>İlk setin hedefi</Text>
            </View>
            <View style={styles.stepperContainer}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedef tekrar azalt"
                onPress={() => setCurrentTargetReps(prev => Math.max(1, prev - 1))}
                style={styles.stepperButton}
              >
                <Ionicons name="remove" size={18} color={mobileTheme.colors.text} />
              </Pressable>
              <Text style={styles.stepperValue}>{currentTargetReps}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedef tekrar artır"
                onPress={() => setCurrentTargetReps(prev => Math.min(100, prev + 1))}
                style={styles.stepperButton}
              >
                <Ionicons name="add" size={18} color={mobileTheme.colors.text} />
              </Pressable>
            </View>
          </View>

          {/* Dinlenme Süresi Seçimi */}
          <View style={styles.restConfigSection}>
            <View style={styles.settingRowHeader}>
              <Text style={styles.settingLabel}>Set Arası Dinlenme</Text>
              <Text style={styles.settingValueHighlight}>{defaultRestSeconds} sn</Text>
            </View>
            <View style={styles.chipRow}>
              {REST_PRESETS.map(preset => (
                <Chip
                  key={preset}
                  label={`${preset} sn`}
                  selected={defaultRestSeconds === preset}
                  onPress={() => setDefaultRestSeconds(preset)}
                />
              ))}
            </View>
          </View>

          <Button
            label={`${selectedExercise.label} Antrenmanını Başlat`}
            onPress={handleStartWorkout}
          />
        </Card>
      ) : null}

      {/* 3. Çalışma Evresi (phase === 'work') */}
      {phase === "work" ? (
        <Card style={styles.activeCard}>
          <View style={styles.setPhaseHeader}>
            <View style={styles.statusPillActive}>
              <Ionicons name="barbell" size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.statusPillText}>ÇALIŞMA SETİ</Text>
            </View>
            <Text style={styles.progressCounter}>
              Set {currentSet} / {totalSets}
            </Text>
          </View>

          {/* Büyük Hedef Tekrar Sayısı ve Anlık Değiştirme */}
          <View style={styles.targetDisplaySection}>
            <Text style={styles.targetHeading}>Mevcut Set Hedefi</Text>
            <View style={styles.bigTargetRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedefi 1 azalt"
                onPress={() => handleAdjustNextTarget(-1)}
                style={styles.bigStepperBtn}
              >
                <Ionicons name="remove" size={26} color={mobileTheme.colors.text} />
              </Pressable>

              <View style={styles.targetNumberBox}>
                <Text style={styles.targetNumber}>{currentTargetReps}</Text>
                <Text style={styles.targetUnit}>Tekrar</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedefi 1 artır"
                onPress={() => handleAdjustNextTarget(1)}
                style={styles.bigStepperBtn}
              >
                <Ionicons name="add" size={26} color={mobileTheme.colors.text} />
              </Pressable>
            </View>

            {/* Hızlı Rekor Girişimi Çipleri */}
            <View style={styles.recordAttemptRow}>
              <Text style={styles.recordPrompt}>Rekor Girişimi:</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedefe 2 tekrar ekle"
                onPress={() => handleAdjustNextTarget(2)}
                style={styles.quickRecordChip}
              >
                <Text style={styles.quickRecordText}>+2 Rekor</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedefe 5 tekrar ekle"
                onPress={() => handleAdjustNextTarget(5)}
                style={styles.quickRecordChip}
              >
                <Text style={styles.quickRecordText}>+5 Rekor 🔥</Text>
              </Pressable>
            </View>
          </View>

          <Button
            label={`Seti Tamamla (${currentTargetReps} Tekrar) & Dinlen`}
            onPress={() => handleCompleteSet(currentTargetReps)}
          />
        </Card>
      ) : null}

      {/* 4. Dinlenme Evresi (phase === 'rest') */}
      {phase === "rest" ? (
        <Card style={styles.activeCard}>
          <View style={styles.setPhaseHeader}>
            <View style={styles.statusPillRest}>
              <Ionicons name="time" size={14} color={mobileTheme.colors.warning} />
              <Text style={styles.statusPillRestText}>DİNLENME SÜRESİ</Text>
            </View>
            <Text style={styles.progressCounter}>
              Sıradaki: Set {currentSet} / {totalSets}
            </Text>
          </View>

          {/* Geriye Sayım Göstergesi */}
          <View style={styles.timerDisplayContainer}>
            <Text style={styles.timerValue}>{formatSeconds(remainingRest)}</Text>
            <View style={styles.timerProgressBar}>
              <ProgressBar
                value={remainingRest / defaultRestSeconds}
                color={mobileTheme.colors.warning}
                label="Kalan dinlenme süresi"
              />
            </View>
          </View>

          {/* Sayaç Ayar ve Kontrol Butonları */}
          <View style={styles.timerControlsRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="15 saniye azalt"
              onPress={() => handleAdjustRestTime(-15)}
              style={styles.timerModifierBtn}
            >
              <Text style={styles.timerModifierText}>-15s</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isTimerRunning ? "Sayacı duraklat" : "Sayaca devam et"}
              onPress={() => setIsTimerRunning(prev => !prev)}
              style={styles.timerPlayBtn}
            >
              <Ionicons
                name={isTimerRunning ? "pause" : "play"}
                size={22}
                color={mobileTheme.colors.onPrimary}
              />
              <Text style={styles.timerPlayText}>
                {isTimerRunning ? "Duraklat" : "Devam Et"}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="15 saniye artır"
              onPress={() => handleAdjustRestTime(15)}
              style={styles.timerModifierBtn}
            >
              <Text style={styles.timerModifierText}>+15s</Text>
            </Pressable>
          </View>

          {/* Dinlenme esnasında sıradaki çalışma için hedef ayarlama */}
          <View style={styles.nextTargetPreview}>
            <View style={styles.nextTargetHeader}>
              <Text style={styles.nextTargetLabel}>
                Sıradaki Set ({currentSet}. Set) İçin Hedef:
              </Text>
              <Text style={styles.nextTargetValue}>{currentTargetReps} Tekrar</Text>
            </View>
            <View style={styles.stepperContainerCenter}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedefi bir azalt"
                onPress={() => handleAdjustNextTarget(-1)}
                style={styles.stepperButton}
              >
                <Ionicons name="remove" size={18} color={mobileTheme.colors.text} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedefi bir artır"
                onPress={() => handleAdjustNextTarget(1)}
                style={styles.stepperButton}
              >
                <Ionicons name="add" size={18} color={mobileTheme.colors.text} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hedefe rekor artışı yap"
                onPress={() => handleAdjustNextTarget(3)}
                style={styles.quickRecordChipSmall}
              >
                <Text style={styles.quickRecordText}>+3 Rekor Hedefi</Text>
              </Pressable>
            </View>
          </View>

          <Button
            label="Dinlenmeyi Bitir & Sete Başla"
            variant="secondary"
            onPress={handleSkipRest}
          />
        </Card>
      ) : null}

      {/* 5. Tamamlandı Evresi (phase === 'finished') */}
      {phase === "finished" ? (
        <Card style={styles.finishedCard}>
          <View style={styles.finishedIconCircle}>
            <Ionicons name="trophy" size={36} color={mobileTheme.colors.primary} />
          </View>
          <Text style={styles.finishedTitle}>Tebrikler! Antrenman Tamamlandı</Text>
          <Text style={styles.finishedSubtitle}>
            {selectedExercise.label} için belirlenen tüm {totalSets} seti başarıyla tamamladın.
          </Text>

          <View style={styles.statsSummaryGrid}>
            <View style={styles.statsSummaryBox}>
              <Text style={styles.statsSummaryNumber}>
                {completedSets.reduce((acc, s) => acc + s.actualReps, 0)}
              </Text>
              <Text style={styles.statsSummaryLabel}>Toplam Tekrar</Text>
            </View>
            <View style={styles.statsSummaryBox}>
              <Text style={styles.statsSummaryNumber}>{completedSets.length}</Text>
              <Text style={styles.statsSummaryLabel}>Tamamlanan Set</Text>
            </View>
          </View>

          <Button
            label="Antrenmanı Spor Günlüğüne Kaydet"
            loading={recordSession.isPending}
            onPress={handleSaveToJournal}
          />

          <Button
            label="Yeni Bir Antrenman Başlat"
            variant="secondary"
            onPress={handleResetWorkout}
          />
        </Card>
      ) : null}

      {/* 6. Tamamlanan Setler Listesi (Geçmiş Şeridi) */}
      {completedSets.length > 0 && phase !== "finished" ? (
        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="list-outline" size={18} color={mobileTheme.colors.textSecondary} />
            <Text style={styles.cardTitle}>Tamamlanan Setler</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Son seti geri al"
              onPress={handleUndoLastSet}
              style={styles.undoBtn}
            >
              <Ionicons name="arrow-undo-outline" size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.undoText}>Geri Al</Text>
            </Pressable>
          </View>

          <View style={styles.completedSetsList}>
            {completedSets.map(set => (
              <View key={set.setNumber} style={styles.setRow}>
                <View style={styles.setRowLeft}>
                  <View style={styles.setNumberCircle}>
                    <Text style={styles.setNumberText}>{set.setNumber}</Text>
                  </View>
                  <View>
                    <Text style={styles.setRowTitle}>
                      {set.actualReps} Tekrar
                      {set.isRecord ? " 🔥 Rekor!" : " ✓"}
                    </Text>
                    <Text style={styles.setRowMeta}>Hedef: {set.targetReps}</Text>
                  </View>
                </View>
                <View style={styles.setRowRight}>
                  <Text style={styles.setRestDurationText}>{set.restDurationSeconds}s dinlenme</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      {/* Aktif Antrenmandan Çıkış Butonu */}
      {phase !== "idle" && phase !== "finished" ? (
        <View style={styles.footerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Antrenmanı sıfırla ve iptal et"
            onPress={handleResetWorkout}
            style={styles.cancelWorkoutBtn}
          >
            <Ionicons name="close-circle-outline" size={16} color={mobileTheme.colors.textMuted} />
            <Text style={styles.cancelWorkoutText}>Antrenmanı İptal Et / Sıfırla</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    flex: 1,
  },
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  badgeText: {
    fontSize: 11,
    color: mobileTheme.colors.primary,
    fontWeight: "600",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  settingRowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: mobileTheme.colors.text,
  },
  settingHint: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  settingValueHighlight: {
    fontSize: 14,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  stepperContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  stepperContainerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepperButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValue: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    minWidth: 32,
    textAlign: "center",
  },
  restConfigSection: {
    gap: 6,
    paddingTop: 4,
    paddingBottom: 4,
  },
  activeCard: {
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
    gap: 16,
  },
  setPhaseHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusPillActive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  statusPillRest: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
  },
  statusPillRestText: {
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.warning,
    letterSpacing: 0.5,
  },
  progressCounter: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  targetDisplaySection: {
    alignItems: "center",
    paddingVertical: 8,
    gap: 8,
  },
  targetHeading: {
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "500",
  },
  bigTargetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  bigStepperBtn: {
    width: 48,
    height: 48,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  targetNumberBox: {
    alignItems: "center",
    minWidth: 90,
  },
  targetNumber: {
    fontSize: 44,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    lineHeight: 50,
  },
  targetUnit: {
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  recordAttemptRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  recordPrompt: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontWeight: "500",
  },
  quickRecordChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  quickRecordChipSmall: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  quickRecordText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  timerDisplayContainer: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  timerValue: {
    fontSize: 48,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    letterSpacing: 2,
  },
  timerProgressBar: {
    width: "100%",
    paddingHorizontal: 8,
  },
  timerControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  timerModifierBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
  },
  timerModifierText: {
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  timerPlayBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primary,
    minHeight: mobileTheme.touchTarget.min,
  },
  timerPlayText: {
    fontSize: 14,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },
  nextTargetPreview: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    gap: 8,
  },
  nextTargetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  nextTargetLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: mobileTheme.colors.textSecondary,
  },
  nextTargetValue: {
    fontSize: 14,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  finishedCard: {
    alignItems: "center",
    textAlign: "center",
    paddingVertical: 24,
    gap: 14,
  },
  finishedIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  finishedTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  finishedSubtitle: {
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 16,
  },
  statsSummaryGrid: {
    flexDirection: "row",
    gap: 16,
    width: "100%",
    paddingHorizontal: 8,
    marginVertical: 4,
  },
  statsSummaryBox: {
    flex: 1,
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  statsSummaryNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  statsSummaryLabel: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    marginTop: 2,
  },
  undoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  undoText: {
    fontSize: 12,
    color: mobileTheme.colors.primary,
    fontWeight: "600",
  },
  completedSetsList: {
    gap: 8,
  },
  setRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  setRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  setNumberCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  setNumberText: {
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  setRowTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  setRowMeta: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  setRowRight: {
    alignItems: "flex-end",
  },
  setRestDurationText: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  footerActions: {
    alignItems: "center",
    paddingVertical: 8,
  },
  cancelWorkoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 8,
  },
  cancelWorkoutText: {
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
  },
}));