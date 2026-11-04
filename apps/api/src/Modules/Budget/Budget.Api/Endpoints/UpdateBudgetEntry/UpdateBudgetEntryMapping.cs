using PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;
using PersonalHub.Modules.Budget.Application.Mapping;

namespace PersonalHub.Modules.Budget.Api.Endpoints.UpdateBudgetEntry;

internal static class UpdateBudgetEntryMapping
{
    internal static UpdateBudgetEntryCommand ToCommand(this UpdateBudgetEntryRequest request, string userId, Guid entryId) =>
        new(userId,
            entryId,
            BudgetEnumMapping.ToDomainScope((int)request.Scope),
            BudgetEnumMapping.ToDomainEntryType((int)request.Type),
            request.Amount,
            request.Category,
            request.Description,
            request.EntryDate,
            request.MemberName);
}
