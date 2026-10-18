using PersonalHub.Domain.Budget;

namespace PersonalHub.Application.Modules.Budget.Contracts;

public sealed record BudgetEntryRequest(
    BudgetScope Scope,
    BudgetEntryType Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName);
