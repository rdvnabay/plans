using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Queries.GetEntries;

public sealed record GetBudgetEntriesQuery(string UserId, BudgetScope Scope, DateOnly From, DateOnly To);
