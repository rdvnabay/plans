import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type WorkoutExercise = {
  id: string;
  name: string;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
};

export type WorkoutRoutine = {
  id: string;
  title: string;
  weekdays: number[]; // 0 = Pazartesi, 6 = Pazar
  exercises: WorkoutExercise[];
};

const STORAGE_KEY = "@personalhub/sports_workout_routines_v1";

export const DEFAULT_WORKOUT_ROUTINES: WorkoutRoutine[] = [];

export function useWorkoutRoutines() {
  const [routines, setRoutines] = useState<WorkoutRoutine[]>(DEFAULT_WORKOUT_ROUTINES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(stored => {
        if (!active) return;
        if (stored) {
          try {
            const parsed = JSON.parse(stored) as WorkoutRoutine[];
            if (Array.isArray(parsed)) {
              setRoutines(parsed);
            }
          } catch {
            // varsayılan kalır
          }
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const saveRoutine = useCallback(async (routine: WorkoutRoutine) => {
    setRoutines(prev => {
      const idx = prev.findIndex(r => r.id === routine.id);
      const next = idx >= 0 ? [...prev.slice(0, idx), routine, ...prev.slice(idx + 1)] : [...prev, routine];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const deleteRoutine = useCallback(async (routineId: string) => {
    setRoutines(prev => {
      const next = prev.filter(r => r.id !== routineId);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  return {
    routines,
    loading,
    saveRoutine,
    deleteRoutine,
  };
}
