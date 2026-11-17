import { useMutation, useQuery } from "@tanstack/react-query";
import type { CreateExamGoalInput, CreateMockExamInput, UpdateExamGoalInput } from "@personalhub/api-client";
import { calculateExamNet, EXAM_DEFINITIONS, EXAM_KINDS, fromDateKey, type ExamKind } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { useRefreshAfterSave, type StatsPeriod } from "@/features/modules";

export type ExamType = ExamKind;

export const examTypes = EXAM_KINDS.map(kind => ({ value: kind, label: EXAM_DEFINITIONS[kind].label }));

export const examKeys = {
  all: ["exams"] as const,
  curriculum: (type: ExamType) => ["exams", "curriculum", type] as const,
  summary: (type: ExamType) => ["exams", "summary", type] as const,
  analytics: (type: ExamType, period: StatsPeriod) => ["exams", "analytics", type, period] as const,
  mocks: (type: ExamType) => ["exams", "mocks", type] as const,
  goalsRoot: ["exams", "goals"] as const,
  goals: (type: ExamType) => ["exams", "goals", type] as const,
  sessions: ["exams", "sessions"] as const,
};

export function useExamCurriculum(type: ExamType) {
  return useQuery({
    queryKey: examKeys.curriculum(type),
    queryFn: async () => (await mobileApi.getExamCurriculum(type)).data,
    staleTime: 60 * 60 * 1000,
  });
}

export function useExamSummary(type: ExamType) {
  return useQuery({
    queryKey: examKeys.summary(type),
    queryFn: async () => (await mobileApi.getExamSummary(type)).data,
  });
}

export function useExamAnalytics(type: ExamType, period: StatsPeriod) {
  return useQuery({
    queryKey: examKeys.analytics(type, period),
    queryFn: async () => (await mobileApi.getExamAnalytics(type, period)).data,
  });
}

export function useMockExams(type: ExamType) {
  return useQuery({ queryKey: examKeys.mocks(type), queryFn: async () => (await mobileApi.getMockExams(type)).data });
}

/** Tüm sınav türlerinin konu çalışmaları; sınava göre ayırmak için `filterSessionsByCurriculum`. */
export function useExamSessions() {
  return useQuery({
    queryKey: examKeys.sessions,
    queryFn: async () => (await mobileApi.getStudySessions()).data.filter(session => session.moduleType === "exam"),
  });
}

export type ExamSessionDraft = {
  topicId: string;
  topicName: string;
  durationMinutes: number;
  correctCount: number;
  incorrectCount: number;
  emptyCount: number;
  notes?: string;
  /** Geçmiş gün için "YYYY-AA-GG"; bugünse verilmez. */
  dateKey?: string;
  /** Açık ISO tarih/saat; verilirse `dateKey` yerine kullanılır. */
  sessionDate?: string;
  /** Karşılanan günlük plan bloğu. */
  planBlockId?: string;
};

export function useCreateExamSession() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async (draft: ExamSessionDraft) => {
      const resolvedSessionDate =
        draft.sessionDate ?? (draft.dateKey ? fromDateKey(draft.dateKey).toISOString() : undefined);
      return (
        await mobileApi.createExamSession({
          moduleType: "exam",
          subjectId: draft.topicId,
          subjectName: draft.topicName,
          durationMinutes: draft.durationMinutes,
          correctCount: draft.correctCount,
          incorrectCount: draft.incorrectCount,
          emptyCount: draft.emptyCount,
          totalCount: draft.correctCount + draft.incorrectCount + draft.emptyCount,
          ...(draft.notes ? { notes: draft.notes } : {}),
          // Geçmiş güne kayıt açık saat verilmezse öğlen saatiyle gönderilir; saat dilimi kaymasında gün değişmez.
          ...(resolvedSessionDate ? { sessionDate: resolvedSessionDate } : {}),
          ...(draft.planBlockId ? { planBlockId: draft.planBlockId } : {}),
        })
      ).data;
    },
    onSuccess: () => refresh([examKeys.all]),
  });
}

/** Kaydı geri alır ("Geri al" bildirimi). */
export function useDeleteExamSession() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (id: string) => mobileApi.deleteExamSession(id),
    onSuccess: () => refresh([examKeys.all]),
  });
}

export function useCreateMockExam() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async (input: CreateMockExamInput) => (await mobileApi.createMockExam(input)).data,
    onSuccess: () => refresh([examKeys.all]),
  });
}

export function useExamGoals(type: ExamType) {
  return useQuery({
    queryKey: examKeys.goals(type),
    queryFn: async () => (await mobileApi.getExamGoals(type)).data,
  });
}

export function useCreateExamGoal() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async (input: CreateExamGoalInput) => (await mobileApi.createExamGoal(input)).data,
    onSuccess: (_goal, input) => refresh([examKeys.goals(input.examType)]),
  });
}

export function useUpdateExamGoal() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async ({ goalId, input }: { goalId: string; input: UpdateExamGoalInput }) =>
      (await mobileApi.updateExamGoal(goalId, input)).data,
    onSuccess: goal => refresh([examKeys.goals(goal.examType)]),
  });
}

export function useDeleteExamGoal() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (goalId: string) => mobileApi.deleteExamGoal(goalId),
    onSuccess: () => refresh([examKeys.goalsRoot]),
  });
}

/** ÖSYM'nin yanlış götürme oranı: LGS'de 3 yanlış, diğerlerinde 4 yanlış 1 doğruyu götürür. */
export function calculateNet(type: ExamType, correct: number, incorrect: number): number {
  return calculateExamNet(type, correct, incorrect);
}

export function formatNet(value: number): string {
  return value.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
}
