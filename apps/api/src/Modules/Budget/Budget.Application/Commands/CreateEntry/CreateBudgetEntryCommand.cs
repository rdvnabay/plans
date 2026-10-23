using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

internal sealed record CreateBudgetEntryCommand(string UserId, BudgetScope Scope, BudgetEntryType Type, decimal Amount,
    string Category, string? Description, DateOnly EntryDate, string? MemberName);
