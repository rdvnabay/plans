import { useMutation, useQuery } from "@tanstack/react-query";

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

export const courseExamPreferencesKey = ["courses", "examDates"] as const;

export const DEFAULT_COURSE_EXAM_PREFERENCES: CourseExamPreferences = {
  examDates: [],
};

export function useCourseExamPreferences() {
  return useQuery({
    queryKey: courseExamPreferencesKey,
    queryFn: async () => DEFAULT_COURSE_EXAM_PREFERENCES,
  });
}

export function useUpdateCourseExamPreferences() {
  return useMutation({
    mutationFn: async (next: CourseExamPreferences) => next,
  });
}

export async function clearCourseExamPreferences(): Promise<void> {}
