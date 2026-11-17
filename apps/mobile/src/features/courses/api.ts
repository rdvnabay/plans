import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CourseSlotDto,
  CoursesOverviewDto,
  CreateCoursePayload,
  UpdateCoursePayload,
  UpdateCourseSettingsPayload,
  UpsertCourseSlotPayload,
} from "@personalhub/api-client";
import { generateCoursePeriodSlots } from "@personalhub/shared";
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

const courseSlotMutationKey = ["courses", "slots"] as const;

/** İyimser olarak eklenen, sunucudan henüz kimliği dönmemiş saat kaydı. */
export const OPTIMISTIC_SLOT_PREFIX = "optimistic-";

export function isOptimisticSlotId(id: string): boolean {
  return id.startsWith(OPTIMISTIC_SLOT_PREFIX);
}

function applyOptimisticUpsert(overview: CoursesOverviewDto, payload: UpsertCourseSlotPayload): CoursesOverviewDto {
  const course = overview.courses.find(item => item.id === payload.courseId);
  if (!course) return overview;
  const existing = overview.slots.find(
    slot => slot.dayOfWeek === payload.dayOfWeek && slot.periodIndex === payload.periodIndex
  );
  const timing = generateCoursePeriodSlots(overview.settings, payload.dayOfWeek, []).find(
    slot => slot.periodIndex === payload.periodIndex
  );
  const next: CourseSlotDto = {
    id: existing?.id ?? `${OPTIMISTIC_SLOT_PREFIX}${payload.dayOfWeek}-${payload.periodIndex}`,
    courseId: course.id,
    courseName: course.name,
    teacher: course.teacher,
    room: course.room,
    color: course.color,
    dayOfWeek: payload.dayOfWeek,
    periodIndex: payload.periodIndex,
    startTime: timing?.startTime ?? existing?.startTime ?? "",
    endTime: timing?.endTime ?? existing?.endTime ?? "",
    breakDurationMinutes: timing?.breakDurationMinutes ?? existing?.breakDurationMinutes ?? 0,
    isLunchBreakAfter: timing?.isLunchBreakAfter ?? existing?.isLunchBreakAfter ?? false,
    updatedAt: new Date().toISOString(),
  };
  return {
    ...overview,
    slots: [...overview.slots.filter(slot => slot !== existing), next],
  };
}

/** Saat atama ve kaldırma anında ekrana yansır; hata olursa önceki hale döner, son işlemden sonra sunucuyla eşitlenir. */
function useOptimisticSlotMutation<TPayload>(
  mutationFn: (payload: TPayload) => Promise<unknown>,
  apply: (overview: CoursesOverviewDto, payload: TPayload) => CoursesOverviewDto
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: courseSlotMutationKey,
    mutationFn,
    onMutate: async (payload: TPayload) => {
      await queryClient.cancelQueries({ queryKey: coursesOverviewKey });
      const previous = queryClient.getQueryData<CoursesOverviewDto>(coursesOverviewKey);
      if (previous) {
        queryClient.setQueryData<CoursesOverviewDto>(coursesOverviewKey, apply(previous, payload));
      }
      return { previous };
    },
    onError: (_error, _payload, context) => {
      if (context?.previous) queryClient.setQueryData(coursesOverviewKey, context.previous);
    },
    onSettled: () => {
      // Art arda yapılan atamalarda ara yenilemeler iyimser durumu ezmesin diye yalnız son işlemden sonra eşitlenir.
      if (queryClient.isMutating({ mutationKey: courseSlotMutationKey }) <= 1) {
        void queryClient.invalidateQueries({ queryKey: coursesOverviewKey });
      }
    },
  });
}

export function useUpsertCourseSlot() {
  return useOptimisticSlotMutation(async (payload: UpsertCourseSlotPayload) => {
    const response = await mobileApi.upsertCourseSlot(payload);
    return response.data;
  }, applyOptimisticUpsert);
}

export function useDeleteCourseSlot() {
  return useOptimisticSlotMutation(
    async (id: string) => {
      await mobileApi.deleteCourseSlot(id);
    },
    (overview, id) => ({ ...overview, slots: overview.slots.filter(slot => slot.id !== id) })
  );
}

/** Bir gün için hedef atama: ders sırası → ders kimliği (`null` = boş). */
export type CourseDayPlan = ReadonlyMap<number, string | null>;

export interface CourseDayPlanChange {
  dayOfWeek: number;
  plan: CourseDayPlan;
}

const preMutateSlotsByChanges = new WeakMap<readonly CourseDayPlanChange[], readonly CourseSlotDto[]>();

function applyOptimisticDayPlans(
  overview: CoursesOverviewDto,
  changes: readonly CourseDayPlanChange[]
): CoursesOverviewDto {
  let next = overview;
  for (const change of changes) {
    for (const [periodIndex, courseId] of change.plan) {
      if (courseId) {
        next = applyOptimisticUpsert(next, { dayOfWeek: change.dayOfWeek, periodIndex, courseId });
      } else {
        next = {
          ...next,
          slots: next.slots.filter(slot => !(slot.dayOfWeek === change.dayOfWeek && slot.periodIndex === periodIndex)),
        };
      }
    }
  }
  return next;
}

/**
 * Birden çok günün atamasını anında ekrana yansıtır ve sırayla sunucuya uygular (gün kopyalama, temizleme, geri alma).
 * Yalnız farklı olan saatler için istek atılır; hata olursa önceki duruma döner, sonunda sunucuyla eşitlenir.
 */
export function useApplyCourseDayPlans() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: courseSlotMutationKey,
    mutationFn: async (changes: readonly CourseDayPlanChange[]) => {
      const baseSlots =
        preMutateSlotsByChanges.get(changes) ??
        queryClient.getQueryData<CoursesOverviewDto>(coursesOverviewKey)?.slots ??
        [];
      for (const change of changes) {
        for (const [periodIndex, courseId] of change.plan) {
          const current = baseSlots.find(
            slot => slot.dayOfWeek === change.dayOfWeek && slot.periodIndex === periodIndex
          );
          if (courseId) {
            if (current && !isOptimisticSlotId(current.id) && current.courseId === courseId) continue;
            await mobileApi.upsertCourseSlot({ dayOfWeek: change.dayOfWeek, periodIndex, courseId });
          } else if (current && !isOptimisticSlotId(current.id)) {
            await mobileApi.deleteCourseSlot(current.id);
          }
        }
      }
    },
    onMutate: async changes => {
      await queryClient.cancelQueries({ queryKey: coursesOverviewKey });
      const previous = queryClient.getQueryData<CoursesOverviewDto>(coursesOverviewKey);
      if (previous) {
        preMutateSlotsByChanges.set(changes, previous.slots);
        queryClient.setQueryData<CoursesOverviewDto>(coursesOverviewKey, applyOptimisticDayPlans(previous, changes));
      }
      return { previous };
    },
    onError: (_error, _changes, context) => {
      if (context?.previous) queryClient.setQueryData(coursesOverviewKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: coursesOverviewKey }),
  });
}
