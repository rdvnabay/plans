using PersonalHub.Modules.Budget.Api.Contracts;

namespace PersonalHub.Modules.Budget.Api.Endpoints.GetBudgetEntries;

/// <summary>Query string of <c>GET api/v1/budget/entries</c>.</summary>
public sealed record GetBudgetEntriesRequest(BudgetScope Scope, DateOnly From, DateOnly To);
