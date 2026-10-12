using PersonalHub.Application.Modules.Budget.Contracts;

namespace PersonalHub.Application.Modules.Budget.CreateEntry;

public sealed record CreateBudgetEntryCommand(string UserId, BudgetEntryRequest Request);
