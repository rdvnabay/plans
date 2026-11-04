using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Application.Queries.GetEntries;

namespace PersonalHub.Modules.Budget.Api.Endpoints.GetBudgetEntries;

internal static class GetBudgetEntriesMapping
{
    internal static GetBudgetEntriesQuery ToQuery(this GetBudgetEntriesRequest request, string userId) =>
        new(userId, BudgetEnumMapping.ToDomainScope((int)request.Scope), request.From, request.To);
}
