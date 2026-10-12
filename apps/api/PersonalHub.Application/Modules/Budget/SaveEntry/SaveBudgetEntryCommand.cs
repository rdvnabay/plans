using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Budget.SaveEntry;

public sealed record SaveBudgetEntryCommand(string UserId, Guid? EntryId, BudgetEntryRequest Request);
