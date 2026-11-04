using PersonalHub.Modules.Budget.Api.Contracts;

namespace PersonalHub.Modules.Budget.Api.Endpoints.CreateBudgetEntry;

public sealed record CreateBudgetEntryRequest(
    BudgetScope Scope,
    BudgetEntryType Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName);
