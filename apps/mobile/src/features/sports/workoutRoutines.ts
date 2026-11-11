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

export const DEFAULT_WORKOUT_ROUTINES: WorkoutRoutine[] = [
  {
    id: "default-upper-body",
    title: "Üst Vücut & Şınav Kuvveti",
    weekdays: [0, 2, 4], // Pazartesi, Çarşamba, Cuma
    exercises: [
      {
        id: "ex-pushup",
        name: "Şınav",
        targetSets: 4,
        targetReps: 15,
        restSeconds: 60,
      },
      {
        id: "ex-pullup",
        name: "Barfiks",
        targetSets: 3,
        targetReps: 8,
        restSeconds: 90,
      },
      {
        id: "ex-dips",
        name: "Dips",
        targetSets: 3,
        targetReps: 12,
        restSeconds: 60,
      },
    ],
  },
  {
    id: "default-core-legs",
    title: "Bacak & Karın Dayanıklılık",
    weekdays: [1, 3], // Salı, Perşembe
    exercises: [
      {
        id: "ex-squat",
        name: "Squat",
        targetSets: 4,
        targetReps: 20,
        restSeconds: 60,
      },
      {
        id: "ex-crunches",
        name: "Mekik",
        targetSets: 3,
        targetReps: 25,
        restSeconds: 45,
      },
    ],
  },
];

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
            if (Array.isArray(parsed) && parsed.length > 0) {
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

  const saveRoutine = useCallback(
    async (routine: WorkoutRoutine) => {
      setRoutines(prev => {
        const updated = prev.some(r => r.id === routine.id)
          ? prev.map(r => (r.id === routine.id ? routine : r))
          : [...prev, routine];

        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => undefined);
        return updated;
      });
    },
    []
  );

  const deleteRoutine = useCallback(
    async (id: string) => {
      setRoutines(prev => {
        const updated = prev.filter(r => r.id !== id);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => undefined);
        return updated;
      });
    },
    []
  );

  return {
    routines,
    loading,
    saveRoutine,
    deleteRoutine,
  };
}
