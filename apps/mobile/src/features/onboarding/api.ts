import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateGoalRequest } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { weeklyReviewKeys } from "@/features/weekly-review";

export function useCreateOnboardingGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateGoalRequest) => mobileApi.createGoal(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: weeklyReviewKeys.goals });
    },
  });
}
