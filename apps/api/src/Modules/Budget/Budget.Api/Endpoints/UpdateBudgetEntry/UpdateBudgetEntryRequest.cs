using PersonalHub.Modules.Budget.Api.Contracts;

namespace PersonalHub.Modules.Budget.Api.Endpoints.UpdateBudgetEntry;

public sealed record UpdateBudgetEntryRequest(
    BudgetScope Scope,
    BudgetEntryType Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName);
