import { useMutation, useQuery } from "@tanstack/react-query";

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

export const courseHomeworkPreferencesKey = ["courses", "homework"] as const;

export const DEFAULT_COURSE_HOMEWORK_PREFERENCES: CourseHomeworkPreferences = {
  homeworkList: [],
};

export function useCourseHomeworkPreferences() {
  return useQuery({
    queryKey: courseHomeworkPreferencesKey,
    queryFn: async () => DEFAULT_COURSE_HOMEWORK_PREFERENCES,
  });
}

export function useUpdateCourseHomeworkPreferences() {
  return useMutation({
    mutationFn: async (next: CourseHomeworkPreferences) => next,
  });
}

export async function clearCourseHomeworkPreferences(): Promise<void> {}
