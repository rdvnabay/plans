using PersonalHub.Application.Modules.Budget.Contracts;

namespace PersonalHub.Application.Modules.Budget.Commands.UpdateEntry;

public sealed record UpdateBudgetEntryCommand(string UserId, Guid EntryId, BudgetEntryRequest Request);
