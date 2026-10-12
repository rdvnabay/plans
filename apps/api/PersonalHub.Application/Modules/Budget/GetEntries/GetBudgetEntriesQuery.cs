using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Budget.GetEntries;

public sealed record GetBudgetEntriesQuery(string UserId, BudgetScope Scope, DateOnly From, DateOnly To);
