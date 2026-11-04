using PersonalHub.Modules.Budget.Application.Commands.CreateEntry;
using PersonalHub.Modules.Budget.Application.Mapping;

namespace PersonalHub.Modules.Budget.Api.Endpoints.CreateBudgetEntry;

internal static class CreateBudgetEntryMapping
{
    internal static CreateBudgetEntryCommand ToCommand(this CreateBudgetEntryRequest request, string userId) =>
        new(userId,
            BudgetEnumMapping.ToDomainScope((int)request.Scope),
            BudgetEnumMapping.ToDomainEntryType((int)request.Type),
            request.Amount,
            request.Category,
            request.Description,
            request.EntryDate,
            request.MemberName);
}
