import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CreateCoursePayload,
  UpdateCoursePayload,
  UpdateCourseSettingsPayload,
  UpsertCourseSlotPayload,
} from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { mobileTheme } from "@/theme";

export { buildTodayCourseBlocks, toCourseDayOfWeekFromDateKey, type TodayCourseBreakMeta } from "@personalhub/shared";

export const coursesOverviewKey = ["courses", "overview"] as const;

export type CourseColorKey = "primary" | "accent" | "success" | "warning" | "danger";

export const COURSE_COLOR_KEYS: readonly CourseColorKey[] = ["primary", "accent", "success", "warning", "danger"];

export const COURSE_COLOR_LABELS: Record<CourseColorKey, string> = {
  primary: "Kiremit rengi",
  accent: "Kehribar rengi",
  success: "Yeşil renk",
  warning: "Turuncu renk",
  danger: "Kırmızı renk",
};

export function resolveCourseColor(colorKey: string | undefined): string {
  switch (colorKey) {
    case "accent":
      return mobileTheme.colors.accent;
    case "success":
      return mobileTheme.colors.success;
    case "warning":
      return mobileTheme.colors.warning;
    case "danger":
      return mobileTheme.colors.danger;
    default:
      return mobileTheme.colors.primary;
  }
}

export function useCoursesOverview() {
  return useQuery({
    queryKey: coursesOverviewKey,
    queryFn: async () => {
      const response = await mobileApi.getCoursesOverview();
      return response.data;
    },
  });
}

export function useUpdateCourseSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateCourseSettingsPayload) => {
      const response = await mobileApi.updateCourseSettings(payload);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: coursesOverviewKey });
    },
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateCoursePayload) => {
      const response = await mobileApi.createCourse(payload);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: coursesOverviewKey });
    },
  });
}

export function useUpdateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateCoursePayload }) => {
      const response = await mobileApi.updateCourse(id, payload);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: coursesOverviewKey });
    },
  });
}

export function useDeleteCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await mobileApi.deleteCourse(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: coursesOverviewKey });
    },
  });
}

export function useUpsertCourseSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpsertCourseSlotPayload) => {
      const response = await mobileApi.upsertCourseSlot(payload);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: coursesOverviewKey });
    },
  });
}

export function useDeleteCourseSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await mobileApi.deleteCourseSlot(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: coursesOverviewKey });
    },
  });
}
