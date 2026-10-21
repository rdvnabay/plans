using PersonalHub.Domain.Budget;

namespace PersonalHub.Application.Modules.Budget.Contracts;

/// <summary>Query string of <c>GET api/v1/budget/entries</c>.</summary>
public sealed record GetBudgetEntriesRequest(BudgetScope Scope, DateOnly From, DateOnly To);
