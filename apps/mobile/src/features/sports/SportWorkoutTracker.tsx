import { useCallback, useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { AccessibilityInfo, Pressable, Text, TextInput, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Sheet } from "@/components/ui/Sheet";
import { useRecordSportSession } from "@/features/sports/api";
import { useWorkoutRoutines, type WorkoutExercise, type WorkoutRoutine } from "@/features/sports/workoutRoutines";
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
  { id: "plank", label: "Plank", icon: "timer-outline" },
] as const;

const REST_PRESETS = [30, 45, 60, 90, 120] as const;
const PLANK_DURATION_PRESETS = [30, 45, 60, 90, 120, 180] as const;
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;
const WEEKDAY_FULL_NAMES = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"] as const;

type CompletedSet = {
  setNumber: number;
  targetReps: number;
  actualReps: number;
  restDurationSeconds: number;
  isRecord?: boolean;
};

type WorkoutPhase = "idle" | "work" | "rest" | "finished";
type MainTabMode = "routine" | "live";

export function SportWorkoutTracker() {
  const { hapticsEnabled } = useMobilePreferences();
  const recordSession = useRecordSportSession();
  const { routines, saveRoutine, deleteRoutine } = useWorkoutRoutines();

  // Ana Görünüm Modu: "routine" (Programım) | "live" (Canlı Sayaç)
  const [mainMode, setMainMode] = useState<MainTabMode>("routine");

  // Gün Seçimi (0: Pazartesi ... 6: Pazar)
  const todayWeekdayIndex = (new Date().getDay() + 6) % 7;
  const [selectedDay, setSelectedDay] = useState<number>(todayWeekdayIndex);

  // Program Düzenleme/Ekleme Modalı
  const [editingRoutine, setEditingRoutine] = useState<WorkoutRoutine | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Egzersiz ve canlı sayaç yapılandırması
  const [activeExerciseName, setActiveExerciseName] = useState<string>("Şınav");
  const [totalSets, setTotalSets] = useState(4);
  const [defaultRestSeconds, setDefaultRestSeconds] = useState(60);
  const [plankTargetSeconds, setPlankTargetSeconds] = useState(60);
  const [plankActiveTotalSeconds, setPlankActiveTotalSeconds] = useState(60);
  const [remainingPlankSeconds, setRemainingPlankSeconds] = useState(60);
  const [completedPlankSeconds, setCompletedPlankSeconds] = useState(0);
  const isPlank = activeExerciseName === "Plank";

  // Canlı Antrenman Durumu
  const [phase, setPhase] = useState<WorkoutPhase>("idle");
  const [currentSet, setCurrentSet] = useState(1);
  const [currentTargetReps, setCurrentTargetReps] = useState(15);
  const [completedSets, setCompletedSets] = useState<CompletedSet[]>([]);

  // Dinlenme Sayacı
  const [remainingRest, setRemainingRest] = useState(60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Haptics yardımcıları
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

  // Sayaç temizleme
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
            AccessibilityInfo.announceForAccessibility("Dinlenme süresi bitti, çalışma seti başladı.");
            setPhase("work");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (phase === "work" && isPlank && isTimerRunning) {
      timerRef.current = setInterval(() => {
        setRemainingPlankSeconds(prev => {
          if (prev <= 1) {
            clearCurrentTimer();
            setIsTimerRunning(false);
            triggerCompletionHaptic();
            AccessibilityInfo.announceForAccessibility("Plank süresi tamamlandı.");
            setCompletedPlankSeconds(plankActiveTotalSeconds);
            setPhase("finished");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearCurrentTimer();
    }

    return () => clearCurrentTimer();
  }, [phase, isPlank, isTimerRunning, plankActiveTotalSeconds, clearCurrentTimer, triggerCompletionHaptic]);

  // Süre Bazlı Plank Antrenmanını Başlat
  const startPlankWorkout = (durationSecs: number) => {
    const safeDuration = Math.max(5, Math.min(3600, Math.round(durationSecs)));
    triggerTick();
    setActiveExerciseName("Plank");
    setPlankTargetSeconds(safeDuration);
    setPlankActiveTotalSeconds(safeDuration);
    setRemainingPlankSeconds(safeDuration);
    setCompletedPlankSeconds(0);
    setCompletedSets([]);
    setIsTimerRunning(true);
    setPhase("work");
    setMainMode("live");
  };

  // Canlı Antrenmanı Başlat
  const startLiveWorkout = (
    exerciseName: string,
    targetSetsCount: number,
    targetRepsCount: number,
    restSecs: number
  ) => {
    if (exerciseName.trim().toLowerCase() === "plank") {
      startPlankWorkout(restSecs > 0 ? restSecs : plankTargetSeconds);
      return;
    }
    triggerTick();
    setActiveExerciseName(exerciseName);
    setTotalSets(targetSetsCount);
    setCurrentTargetReps(targetRepsCount);
    setDefaultRestSeconds(restSecs);
    setCompletedSets([]);
    setCurrentSet(1);
    setRemainingRest(restSecs);
    setIsTimerRunning(false);
    setPhase("work");
    setMainMode("live");
  };

  // Antrenmanı Sıfırla / Başa Al
  const handleResetWorkout = () => {
    clearCurrentTimer();
    setPhase("idle");
    setCurrentSet(1);
    setCompletedSets([]);
    setCompletedPlankSeconds(0);
    setRemainingPlankSeconds(plankTargetSeconds);
    setIsTimerRunning(false);
  };

  // Plank Süresi Ekle / Azalt
  const handleAdjustPlankTime = (deltaSeconds: number) => {
    triggerTick();
    setRemainingPlankSeconds(prev => {
      const next = Math.max(5, prev + deltaSeconds);
      setPlankActiveTotalSeconds(total => Math.max(next, total + deltaSeconds, 5));
      return next;
    });
  };

  // Plank Antrenmanını Tamamla
  const handleCompletePlank = () => {
    clearCurrentTimer();
    setIsTimerRunning(false);
    triggerCompletionHaptic();
    const elapsed = plankActiveTotalSeconds - remainingPlankSeconds;
    const finalSeconds = elapsed > 0 ? elapsed : plankActiveTotalSeconds;
    setCompletedPlankSeconds(finalSeconds);
    AccessibilityInfo.announceForAccessibility("Plank antrenmanı tamamlandı.");
    setPhase("finished");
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
      triggerCompletionHaptic();
      setPhase("finished");
    } else {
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
    if (isPlank) {
      const recordedSeconds = completedPlankSeconds > 0 ? completedPlankSeconds : plankTargetSeconds;
      const estimatedMinutes = Math.max(1, Math.round(recordedSeconds / 60));

      recordSession.mutate(
        {
          branch: activeExerciseName,
          durationMinutes: estimatedMinutes,
          notes: `Plank: ${formatSeconds(recordedSeconds)} (${recordedSeconds} sn) tamamlandı.`,
          sessionDate: new Date().toISOString(),
        },
        {
          onSuccess: () => {
            triggerCompletionHaptic();
            handleResetWorkout();
          },
        }
      );
      return;
    }

    const totalReps = completedSets.reduce((acc, s) => acc + s.actualReps, 0);
    const estimatedMinutes = Math.max(5, Math.round((completedSets.length * defaultRestSeconds + totalReps * 3) / 60));

    recordSession.mutate(
      {
        branch: activeExerciseName,
        durationMinutes: estimatedMinutes,
        notes: `${totalSets} set ${activeExerciseName}: Toplam ${totalReps} tekrar tamamlandı.`,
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

  // Seçili güne ait programlar
  const dayRoutines = routines.filter(r => r.weekdays.includes(selectedDay));

  return (
    <View style={styles.container}>
      {/* 1. Üst Mod Değiştirici: Programım / Canlı Sayaç */}
      <SegmentedControl<MainTabMode>
        options={[
          { value: "routine", label: "Programım" },
          { value: "live", label: "Canlı Sayaç" },
        ]}
        value={mainMode}
        onChange={setMainMode}
      />

      {/* ======================= MOD A: PROGRAM YÖNETİMİ ======================= */}
      {mainMode === "routine" ? (
        <>
          {/* API Senkronizasyon Bilgisi */}
          <View style={styles.apiWarningBox}>
            <Ionicons name="information-circle-outline" size={18} color={mobileTheme.colors.warning} />
            <Text style={styles.apiWarningText}>
              Antrenman programları yerel cihazınızda saklanmaktadır. Henüz API senkronizasyon desteği bulunmamaktadır.
            </Text>
          </View>

          {/* Haftalık Gün Seçici */}
          <Card>
            <View style={styles.cardHeader}>
              <Ionicons name="calendar-outline" size={18} color={mobileTheme.colors.primary} />
              <Text style={styles.cardTitle}>Haftalık Program Çizelgesi</Text>
            </View>

            <View style={styles.daySelectorRow}>
              {WEEKDAYS.map((label, idx) => {
                const isSelected = selectedDay === idx;
                const isToday = todayWeekdayIndex === idx;
                const hasRoutines = routines.some(r => r.weekdays.includes(idx));

                return (
                  <Pressable
                    key={label}
                    accessibilityRole="button"
                    accessibilityLabel={`${WEEKDAY_FULL_NAMES[idx]}${isToday ? " (Bugün)" : ""}`}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      triggerTick();
                      setSelectedDay(idx);
                    }}
                    style={[
                      styles.dayButton,
                      isSelected && styles.dayButtonSelected,
                      isToday && !isSelected && styles.dayButtonToday,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayButtonText,
                        isSelected && styles.dayButtonTextSelected,
                        isToday && !isSelected && styles.dayButtonTextToday,
                      ]}
                    >
                      {label}
                    </Text>
                    {hasRoutines ? (
                      <View style={[styles.dayDot, isSelected ? styles.dayDotSelected : styles.dayDotActive]} />
                    ) : (
                      <View style={styles.dayDotPlaceholder} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {/* Seçili Günün Başlığı ve Eylemleri */}
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>
              {WEEKDAY_FULL_NAMES[selectedDay]} Programı
              {selectedDay === todayWeekdayIndex ? " (Bugün)" : ""}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yeni antrenman programı oluştur"
              onPress={() => {
                triggerTick();
                setEditingRoutine({
                  id: `routine-${Date.now()}`,
                  title: "Yeni Antrenman",
                  weekdays: [selectedDay],
                  exercises: [
                    {
                      id: `ex-${Date.now()}`,
                      name: "Şınav",
                      targetSets: 4,
                      targetReps: 15,
                      restSeconds: 60,
                    },
                  ],
                });
                setIsEditorOpen(true);
              }}
              style={styles.addRoutineBtn}
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.addRoutineText}>Program Ekle</Text>
            </Pressable>
          </View>

          {/* Günün Program Kartları */}
          {dayRoutines.length > 0 ? (
            dayRoutines.map(routine => (
              <Card key={routine.id} style={styles.routineCard}>
                <View style={styles.routineHeader}>
                  <View style={styles.routineHeaderLeft}>
                    <Ionicons name="barbell" size={20} color={mobileTheme.colors.primary} />
                    <Text style={styles.routineTitle}>{routine.title}</Text>
                  </View>
                  <View style={styles.routineActions}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Programı düzenle"
                      onPress={() => {
                        triggerTick();
                        setEditingRoutine(routine);
                        setIsEditorOpen(true);
                      }}
                      style={styles.routineActionBtn}
                    >
                      <Ionicons name="create-outline" size={18} color={mobileTheme.colors.textSecondary} />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Programı sil"
                      onPress={() => {
                        triggerTick();
                        void deleteRoutine(routine.id);
                      }}
                      style={styles.routineActionBtn}
                    >
                      <Ionicons name="trash-outline" size={18} color={mobileTheme.colors.danger} />
                    </Pressable>
                  </View>
                </View>

                {/* Egzersiz Listesi */}
                <View style={styles.exerciseList}>
                  {routine.exercises.map((exercise, index) => (
                    <View key={exercise.id} style={styles.exerciseRow}>
                      <View style={styles.exerciseInfo}>
                        <View style={styles.exerciseNumberBadge}>
                          <Text style={styles.exerciseNumberText}>{index + 1}</Text>
                        </View>
                        <View>
                          <Text style={styles.exerciseName}>{exercise.name}</Text>
                          <Text style={styles.exerciseMeta}>
                            {exercise.targetSets} set · {exercise.targetReps} tekrar · {exercise.restSeconds}s dinlenme
                          </Text>
                        </View>
                      </View>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${exercise.name} antrenmanını canlı sayaçla başlat`}
                        onPress={() =>
                          startLiveWorkout(
                            exercise.name,
                            exercise.targetSets,
                            exercise.targetReps,
                            exercise.restSeconds
                          )
                        }
                        style={styles.startExerciseBtn}
                      >
                        <Ionicons name="play" size={14} color={mobileTheme.colors.onPrimary} />
                        <Text style={styles.startExerciseBtnText}>Başlat</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>

                <Button
                  label={`Tüm Programı Başlat (${routine.exercises[0]?.name ?? "Antrenman"})`}
                  variant="secondary"
                  onPress={() => {
                    const firstEx = routine.exercises[0];
                    if (firstEx) {
                      startLiveWorkout(firstEx.name, firstEx.targetSets, firstEx.targetReps, firstEx.restSeconds);
                    }
                  }}
                />
              </Card>
            ))
          ) : (
            <Card style={styles.emptyDayCard}>
              <Ionicons name="calendar-clear-outline" size={32} color={mobileTheme.colors.textMuted} />
              <Text style={styles.emptyDayTitle}>Bu gün için planlı antrenman yok</Text>
              <Text style={styles.emptyDayDesc}>
                {WEEKDAY_FULL_NAMES[selectedDay]} gününe özel hareketler, setler ve dinlenme süreleri tanımlayabilirsin.
              </Text>
              <Button
                label={`+ ${WEEKDAY_FULL_NAMES[selectedDay]} İçin Program Oluştur`}
                variant="secondary"
                onPress={() => {
                  triggerTick();
                  setEditingRoutine({
                    id: `routine-${Date.now()}`,
                    title: "Antrenman Programı",
                    weekdays: [selectedDay],
                    exercises: [
                      {
                        id: `ex-${Date.now()}`,
                        name: "Şınav",
                        targetSets: 4,
                        targetReps: 15,
                        restSeconds: 60,
                      },
                    ],
                  });
                  setIsEditorOpen(true);
                }}
              />
            </Card>
          )}

          {/* Program Düzenleyici Sheet */}
          <Sheet
            visible={isEditorOpen && editingRoutine !== null}
            title={editingRoutine?.title ? `Program: ${editingRoutine.title}` : "Program Düzenle"}
            onClose={() => setIsEditorOpen(false)}
          >
            {editingRoutine ? (
              <RoutineEditor
                routine={editingRoutine}
                onSave={updated => {
                  void saveRoutine(updated);
                  setIsEditorOpen(false);
                }}
                onCancel={() => setIsEditorOpen(false)}
              />
            ) : null}
          </Sheet>
        </>
      ) : null}

      {/* ======================= MOD B: CANLI SAYAÇ & ANTREMAN ======================= */}
      {mainMode === "live" ? (
        <>
          {/* Egzersiz Başlığı & Hızlı Seçim */}
          <Card>
            <View style={styles.cardHeader}>
              <Ionicons name="barbell-outline" size={20} color={mobileTheme.colors.primary} />
              <Text style={styles.cardTitle}>Canlı Egzersiz: {activeExerciseName}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Canlı Sayaç</Text>
              </View>
            </View>

            <View style={styles.chipRow}>
              {EXERCISES.map(exercise => (
                <Chip
                  key={exercise.id}
                  label={exercise.label}
                  icon={exercise.icon}
                  selected={activeExerciseName === exercise.label}
                  disabled={phase !== "idle"}
                  onPress={() => setActiveExerciseName(exercise.label)}
                />
              ))}
            </View>
          </Card>

          {/* 2. Hazırlık ve Yapılandırma Ekranı (phase === 'idle') */}
          {phase === "idle" ? (
            <Card>
              <View style={styles.cardHeader}>
                <Ionicons
                  name={isPlank ? "timer-outline" : "settings-outline"}
                  size={20}
                  color={mobileTheme.colors.primary}
                />
                <Text style={styles.cardTitle}>{isPlank ? "Plank Süre Planı" : "Set ve Dinlenme Planı"}</Text>
              </View>

              {isPlank ? (
                <>
                  <NumberStepper
                    label="Hedef Plank Süresi"
                    unit="sn"
                    value={plankTargetSeconds}
                    onChange={setPlankTargetSeconds}
                    step={5}
                    min={5}
                    max={3600}
                    presets={PLANK_DURATION_PRESETS}
                    hint={`Toplam süre: ${formatSeconds(plankTargetSeconds)}`}
                  />

                  <Button
                    label={`Plank Antrenmanını Başlat (${formatSeconds(plankTargetSeconds)})`}
                    onPress={() => startPlankWorkout(plankTargetSeconds)}
                  />
                </>
              ) : (
                <>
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
                    label={`${activeExerciseName} Antrenmanını Başlat`}
                    onPress={() =>
                      startLiveWorkout(activeExerciseName, totalSets, currentTargetReps, defaultRestSeconds)
                    }
                  />
                </>
              )}
            </Card>
          ) : null}

          {/* 3. Çalışma Evresi (phase === 'work') */}
          {phase === "work" ? (
            <Card style={styles.activeCard}>
              {isPlank ? (
                <>
                  <View style={styles.setPhaseHeader}>
                    <View style={styles.statusPillActive}>
                      <Ionicons name="timer-outline" size={14} color={mobileTheme.colors.primary} />
                      <Text style={styles.statusPillText}>PLANK SÜRESİ</Text>
                    </View>
                    <Text style={styles.progressCounter}>Hedef: {formatSeconds(plankActiveTotalSeconds)}</Text>
                  </View>

                  <View style={styles.timerDisplayContainer}>
                    <Text style={styles.timerValue}>{formatSeconds(remainingPlankSeconds)}</Text>
                    <View style={styles.timerProgressBar}>
                      <ProgressBar
                        value={plankActiveTotalSeconds > 0 ? remainingPlankSeconds / plankActiveTotalSeconds : 0}
                        color={mobileTheme.colors.primary}
                        label="Kalan plank süresi"
                      />
                    </View>
                  </View>

                  <View style={styles.timerControlsRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="15 saniye azalt"
                      onPress={() => handleAdjustPlankTime(-15)}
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
                      <Text style={styles.timerPlayText}>{isTimerRunning ? "Duraklat" : "Devam Et"}</Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="15 saniye artır"
                      onPress={() => handleAdjustPlankTime(15)}
                      style={styles.timerModifierBtn}
                    >
                      <Text style={styles.timerModifierText}>+15s</Text>
                    </Pressable>
                  </View>

                  <Button label="Plankı Tamamla" onPress={handleCompletePlank} />
                </>
              ) : (
                <>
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
                </>
              )}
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
                  <Ionicons name={isTimerRunning ? "pause" : "play"} size={22} color={mobileTheme.colors.onPrimary} />
                  <Text style={styles.timerPlayText}>{isTimerRunning ? "Duraklat" : "Devam Et"}</Text>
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
                  <Text style={styles.nextTargetLabel}>Sıradaki Set ({currentSet}. Set) İçin Hedef:</Text>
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

              <Button label="Dinlenmeyi Bitir & Sete Başla" variant="secondary" onPress={handleSkipRest} />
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
                {isPlank
                  ? "Plank antrenmanını başarıyla tamamladın."
                  : `${activeExerciseName} için belirlenen tüm ${totalSets} seti başarıyla tamamladın.`}
              </Text>

              <View style={styles.statsSummaryGrid}>
                {isPlank ? (
                  <>
                    <View style={styles.statsSummaryBox}>
                      <Text style={styles.statsSummaryNumber}>
                        {formatSeconds(completedPlankSeconds > 0 ? completedPlankSeconds : plankTargetSeconds)}
                      </Text>
                      <Text style={styles.statsSummaryLabel}>Tamamlanan Süre</Text>
                    </View>
                    <View style={styles.statsSummaryBox}>
                      <Text style={styles.statsSummaryNumber}>
                        {completedPlankSeconds > 0 ? completedPlankSeconds : plankTargetSeconds} sn
                      </Text>
                      <Text style={styles.statsSummaryLabel}>Toplam Saniye</Text>
                    </View>
                  </>
                ) : (
                  <>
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
                  </>
                )}
              </View>

              <Button
                label="Antrenmanı Spor Günlüğüne Kaydet"
                loading={recordSession.isPending}
                onPress={handleSaveToJournal}
              />

              <Button label="Yeni Bir Antrenman Başlat" variant="secondary" onPress={handleResetWorkout} />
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
        </>
      ) : null}
    </View>
  );
}

// ======================== PROGRAM DÜZENLEME MODAL BİLEŞENİ ========================

type RoutineEditorProps = {
  routine: WorkoutRoutine;
  onSave: (routine: WorkoutRoutine) => void;
  onCancel: () => void;
};

function RoutineEditor({ routine, onSave, onCancel }: RoutineEditorProps) {
  const [title, setTitle] = useState(routine.title);
  const [weekdays, setWeekdays] = useState<number[]>(routine.weekdays);
  const [exercises, setExercises] = useState<WorkoutExercise[]>(routine.exercises);

  const toggleDay = (day: number) => {
    setWeekdays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort((a, b) => a - b)));
  };

  const handleAddExercise = () => {
    const newEx: WorkoutExercise = {
      id: `ex-${Date.now()}`,
      name: "Yeni Hareket",
      targetSets: 3,
      targetReps: 12,
      restSeconds: 60,
    };
    setExercises(prev => [...prev, newEx]);
  };

  const updateExercise = (id: string, partial: Partial<WorkoutExercise>) => {
    setExercises(prev => prev.map(ex => (ex.id === id ? { ...ex, ...partial } : ex)));
  };

  const removeExercise = (id: string) => {
    setExercises(prev => prev.filter(ex => ex.id !== id));
  };

  return (
    <View style={editorStyles.container}>
      {/* Program Başlığı */}
      <View style={editorStyles.fieldGroup}>
        <Text style={editorStyles.fieldLabel}>Program Adı</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Örn: Göğüs & Kol, Tüm Vücut..."
          placeholderTextColor={mobileTheme.colors.textMuted}
          style={editorStyles.textInput}
        />
      </View>

      {/* Günler */}
      <View style={editorStyles.fieldGroup}>
        <Text style={editorStyles.fieldLabel}>Hangi Günler Yapılacak?</Text>
        <View style={editorStyles.daysRow}>
          {WEEKDAYS.map((label, idx) => {
            const isSelected = weekdays.includes(idx);
            return <Chip key={label} label={label} selected={isSelected} onPress={() => toggleDay(idx)} />;
          })}
        </View>
      </View>

      {/* Hareketler Listesi */}
      <View style={editorStyles.fieldGroup}>
        <View style={editorStyles.exerciseHeaderRow}>
          <Text style={editorStyles.fieldLabel}>Egzersizler & Setler</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Yeni egzersiz ekle"
            onPress={handleAddExercise}
            style={editorStyles.addExBtn}
          >
            <Ionicons name="add" size={14} color={mobileTheme.colors.primary} />
            <Text style={editorStyles.addExText}>Hareket Ekle</Text>
          </Pressable>
        </View>

        {exercises.map((ex, idx) => (
          <View key={ex.id} style={editorStyles.exerciseItemBox}>
            <View style={editorStyles.exerciseItemTop}>
              <Text style={editorStyles.exerciseItemNumber}>{idx + 1}.</Text>
              <TextInput
                value={ex.name}
                onChangeText={text => updateExercise(ex.id, { name: text })}
                placeholder="Hareket adı"
                placeholderTextColor={mobileTheme.colors.textMuted}
                style={editorStyles.exerciseNameInput}
              />
              {exercises.length > 1 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Bu hareketi kaldır"
                  onPress={() => removeExercise(ex.id)}
                  style={editorStyles.deleteExBtn}
                >
                  <Ionicons name="trash-outline" size={16} color={mobileTheme.colors.danger} />
                </Pressable>
              ) : null}
            </View>

            {/* Set - Tekrar - Dinlenme Ayarları */}
            <View style={editorStyles.exerciseValuesRow}>
              <View style={editorStyles.valBox}>
                <Text style={editorStyles.valLabel}>Set</Text>
                <View style={editorStyles.miniStepper}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Set azalt"
                    onPress={() => updateExercise(ex.id, { targetSets: Math.max(1, ex.targetSets - 1) })}
                    style={editorStyles.miniStepperBtn}
                  >
                    <Ionicons name="remove" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                  <Text style={editorStyles.valText}>{ex.targetSets}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Set artır"
                    onPress={() => updateExercise(ex.id, { targetSets: Math.min(20, ex.targetSets + 1) })}
                    style={editorStyles.miniStepperBtn}
                  >
                    <Ionicons name="add" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                </View>
              </View>

              <View style={editorStyles.valBox}>
                <Text style={editorStyles.valLabel}>Tekrar</Text>
                <View style={editorStyles.miniStepper}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Tekrar azalt"
                    onPress={() => updateExercise(ex.id, { targetReps: Math.max(1, ex.targetReps - 1) })}
                    style={editorStyles.miniStepperBtn}
                  >
                    <Ionicons name="remove" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                  <Text style={editorStyles.valText}>{ex.targetReps}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Tekrar artır"
                    onPress={() => updateExercise(ex.id, { targetReps: Math.min(100, ex.targetReps + 1) })}
                    style={editorStyles.miniStepperBtn}
                  >
                    <Ionicons name="add" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                </View>
              </View>

              <View style={editorStyles.valBox}>
                <Text style={editorStyles.valLabel}>Dinlenme</Text>
                <View style={editorStyles.miniStepper}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Dinlenme azalt"
                    onPress={() => updateExercise(ex.id, { restSeconds: Math.max(15, ex.restSeconds - 15) })}
                    style={editorStyles.miniStepperBtn}
                  >
                    <Ionicons name="remove" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                  <Text style={editorStyles.valText}>{ex.restSeconds}s</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Dinlenme artır"
                    onPress={() => updateExercise(ex.id, { restSeconds: Math.min(300, ex.restSeconds + 15) })}
                    style={editorStyles.miniStepperBtn}
                  >
                    <Ionicons name="add" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        ))}
      </View>

      <Button
        label="Programı Kaydet"
        onPress={() =>
          onSave({
            ...routine,
            title: title.trim() || "Antrenman Programı",
            weekdays,
            exercises,
          })
        }
      />
      <Button label="Vazgeç" variant="secondary" onPress={onCancel} />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 12,
  },
  apiWarningBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: `${mobileTheme.colors.warning}15`,
    borderWidth: 1,
    borderColor: `${mobileTheme.colors.warning}30`,
  },
  apiWarningText: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 18,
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
  daySelectorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
  },
  dayButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
  },
  dayButtonSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  dayButtonToday: {
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  dayButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  dayButtonTextSelected: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "700",
  },
  dayButtonTextToday: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  dayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
  dayDotActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  dayDotSelected: {
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  dayDotPlaceholder: {
    height: 4,
    marginTop: 4,
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  addRoutineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  addRoutineText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  routineCard: {
    gap: 12,
  },
  routineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  routineHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  routineTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  routineActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  routineActionBtn: {
    padding: 8,
    borderRadius: mobileTheme.radius.full,
  },
  exerciseList: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    paddingTop: 8,
  },
  exerciseRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  exerciseInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  exerciseNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  exerciseNumberText: {
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  exerciseMeta: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  startExerciseBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
  },
  startExerciseBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },
  emptyDayCard: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 10,
    textAlign: "center",
  },
  emptyDayTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  emptyDayDesc: {
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 16,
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

const editorStyles = themedStyles(() => ({
  container: {
    gap: 16,
    paddingVertical: 8,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  textInput: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: mobileTheme.colors.text,
    minHeight: mobileTheme.touchTarget.min,
  },
  daysRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  exerciseHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addExBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  addExText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  exerciseItemBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  exerciseItemTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  exerciseItemNumber: {
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    minWidth: 18,
  },
  exerciseNameInput: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 13,
    color: mobileTheme.colors.text,
    minHeight: 36,
  },
  deleteExBtn: {
    padding: 6,
  },
  exerciseValuesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  valBox: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  valLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  miniStepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  miniStepperBtn: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  valText: {
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    minWidth: 26,
    textAlign: "center",
  },
}));
