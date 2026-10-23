using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Api.Contracts;

/// <summary>Query string of <c>GET api/v1/budget/entries</c>.</summary>
public sealed record GetBudgetEntriesRequest(BudgetScope Scope, DateOnly From, DateOnly To);
