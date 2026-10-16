import { useMutation, useQuery } from "@tanstack/react-query";
import { mobileApi } from "@/api/client";
import { useRefreshAfterSave, type StatsPeriod } from "@/features/modules/shared";

export const examTypes = [
  { value: "tyt", label: "TYT" },
  { value: "ayt", label: "AYT" },
  { value: "lgs", label: "LGS" },
  { value: "kpss", label: "KPSS" },
] as const;

export type ExamType = (typeof examTypes)[number]["value"];

export const examKeys = {
  all: ["exams"] as const,
  curriculum: (type: ExamType) => ["exams", "curriculum", type] as const,
  summary: (type: ExamType) => ["exams", "summary", type] as const,
  analytics: (type: ExamType, period: StatsPeriod) => ["exams", "analytics", type, period] as const,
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
  return useQuery({ queryKey: examKeys.summary(type), queryFn: async () => (await mobileApi.getExamSummary(type)).data });
}

export function useExamAnalytics(type: ExamType, period: StatsPeriod) {
  return useQuery({
    queryKey: examKeys.analytics(type, period),
    queryFn: async () => (await mobileApi.getExamAnalytics(type, period)).data,
  });
}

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
};

export function useCreateExamSession() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (draft: ExamSessionDraft) =>
      mobileApi.createExamSession({
        moduleType: "exam",
        subjectId: draft.topicId,
        subjectName: draft.topicName,
        durationMinutes: draft.durationMinutes,
        correctCount: draft.correctCount,
        incorrectCount: draft.incorrectCount,
        emptyCount: draft.emptyCount,
        totalCount: draft.correctCount + draft.incorrectCount + draft.emptyCount,
      }),
    onSuccess: () => refresh([examKeys.all]),
  });
}

/** ÖSYM'nin yanlış götürme oranı: LGS'de 3 yanlış, diğerlerinde 4 yanlış 1 doğruyu götürür. */
export function calculateNet(type: ExamType, correct: number, incorrect: number): number {
  const penalty = type === "lgs" ? 3 : 4;
  return Math.max(0, correct - incorrect / penalty);
}
