import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type CourseExamDate = {
  id: string;
  courseId?: string;
  courseName: string;
  examType: "vize" | "final" | "yazili1" | "yazili2" | "sozlu" | "quiz" | "other";
  dateKey: string; // YYYY-MM-DD
  time?: string; // HH:mm
  classroom?: string;
  note?: string;
  score?: number;
  maxScore?: number;
  isCompleted?: boolean;
  feedback?: string;
};

export type CourseExamPreferences = {
  examDates: CourseExamDate[];
};

const storageKey = "@personalhub/course_exam_preferences";
export const courseExamPreferencesKey = ["courses", "examDates"] as const;

export const DEFAULT_COURSE_EXAM_PREFERENCES: CourseExamPreferences = {
  examDates: [],
};

function parsePreferences(raw: string | null): CourseExamPreferences {
  if (!raw) return DEFAULT_COURSE_EXAM_PREFERENCES;
  try {
    const parsed = JSON.parse(raw) as Partial<CourseExamPreferences>;
    if (!Array.isArray(parsed?.examDates)) return DEFAULT_COURSE_EXAM_PREFERENCES;
    return {
      examDates: parsed.examDates.filter(e => typeof e?.id === "string" && typeof e?.courseName === "string"),
    };
  } catch {
    return DEFAULT_COURSE_EXAM_PREFERENCES;
  }
}

export function useCourseExamPreferences() {
  return useQuery({
    queryKey: courseExamPreferencesKey,
    queryFn: async () => {
      const raw = await AsyncStorage.getItem(storageKey);
      return parsePreferences(raw);
    },
  });
}

export function useUpdateCourseExamPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (next: CourseExamPreferences) => {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    },
    onMutate: async next => {
      await queryClient.cancelQueries({ queryKey: courseExamPreferencesKey });
      const prev = queryClient.getQueryData<CourseExamPreferences>(courseExamPreferencesKey);
      queryClient.setQueryData(courseExamPreferencesKey, next);
      return { prev };
    },
    onError: (_err, _next, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(courseExamPreferencesKey, ctx.prev);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: courseExamPreferencesKey });
    },
  });
}

export async function clearCourseExamPreferences(): Promise<void> {
  await AsyncStorage.removeItem(storageKey);
}
