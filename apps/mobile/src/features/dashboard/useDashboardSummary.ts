import { useQuery } from "@tanstack/react-query";
import type { DashboardSummaryDto } from "@personalhub/api-client";
import { MobileApiError, mobileApi } from "@/api/client";
import { dashboardQueryKey } from "@/api/queryKeys";

export { dashboardQueryKey };

export function useDashboardSummary() {
  return useQuery<DashboardSummaryDto, MobileApiError>({
    queryKey: dashboardQueryKey,
    queryFn: async () => (await mobileApi.getDashboardSummary()).data,
  });
}

export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof MobileApiError ? error.message : fallback;
}
