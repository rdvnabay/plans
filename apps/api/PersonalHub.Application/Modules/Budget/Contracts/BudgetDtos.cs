using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Budget.Contracts;

public sealed record BudgetEntryRequest(
    BudgetScope Scope,
    BudgetEntryType Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName);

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
    DateTime UpdatedAt);
