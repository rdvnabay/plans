using PersonalHub.Application.Modules.Budget.Contracts;

namespace PersonalHub.Application.Modules.Budget.Commands.CreateEntry;

public sealed record CreateBudgetEntryCommand(string UserId, BudgetEntryRequest Request);
