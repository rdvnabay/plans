using PersonalHub.Domain.Budget;

namespace PersonalHub.Application.Modules.Budget.Queries.GetEntries;

public sealed record GetBudgetEntriesQuery(string UserId, BudgetScope Scope, DateOnly From, DateOnly To);
