using PersonalHub.Modules.Budget.Api.Contracts;

namespace PersonalHub.Modules.Budget.Api.Endpoints;

internal sealed record GetBudgetEntriesRequest(BudgetScope Scope, DateOnly From, DateOnly To);
