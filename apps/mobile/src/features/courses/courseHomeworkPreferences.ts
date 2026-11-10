import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type CourseHomework = {
  id: string;
  courseId?: string;
  courseName: string;
  title: string;
  dueDateKey: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  description?: string;
  completed: boolean;
  completedAt?: string;
};

export type CourseHomeworkPreferences = {
  homeworkList: CourseHomework[];
};

const storageKey = "@personalhub/course_homework_preferences";
export const courseHomeworkPreferencesKey = ["courses", "homework"] as const;

export const DEFAULT_COURSE_HOMEWORK_PREFERENCES: CourseHomeworkPreferences = {
  homeworkList: [],
};

function parsePreferences(raw: string | null): CourseHomeworkPreferences {
  if (!raw) return DEFAULT_COURSE_HOMEWORK_PREFERENCES;
  try {
    const parsed = JSON.parse(raw) as Partial<CourseHomeworkPreferences>;
    if (!Array.isArray(parsed?.homeworkList)) return DEFAULT_COURSE_HOMEWORK_PREFERENCES;
    return {
      homeworkList: parsed.homeworkList.filter(
        h => typeof h?.id === "string" && typeof h?.courseName === "string" && typeof h?.title === "string"
      ),
    };
  } catch {
    return DEFAULT_COURSE_HOMEWORK_PREFERENCES;
  }
}

export function useCourseHomeworkPreferences() {
  return useQuery({
    queryKey: courseHomeworkPreferencesKey,
    queryFn: async () => {
      const raw = await AsyncStorage.getItem(storageKey);
      return parsePreferences(raw);
    },
  });
}

export function useUpdateCourseHomeworkPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (next: CourseHomeworkPreferences) => {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    },
    onMutate: async next => {
      await queryClient.cancelQueries({ queryKey: courseHomeworkPreferencesKey });
      const prev = queryClient.getQueryData<CourseHomeworkPreferences>(courseHomeworkPreferencesKey);
      queryClient.setQueryData(courseHomeworkPreferencesKey, next);
      return { prev };
    },
    onError: (_err, _next, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(courseHomeworkPreferencesKey, ctx.prev);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: courseHomeworkPreferencesKey });
    },
  });
}

export async function clearCourseHomeworkPreferences(): Promise<void> {
  await AsyncStorage.removeItem(storageKey);
}
