using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;

internal sealed record UpdateBudgetEntryCommand(string UserId, Guid EntryId, BudgetScope Scope, BudgetEntryType Type,
    decimal Amount, string Category, string? Description, DateOnly EntryDate, string? MemberName);
