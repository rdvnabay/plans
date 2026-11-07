using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Contracts;

public sealed record BudgetEntryDto(
    Guid Id,
    BudgetScope Scope,
    BudgetEntryType Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName,
    DateTime CreatedAt,
    DateTime UpdatedAt
);
