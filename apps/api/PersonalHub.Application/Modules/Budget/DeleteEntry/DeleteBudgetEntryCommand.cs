namespace PersonalHub.Application.Modules.Budget.DeleteEntry;

public sealed record DeleteBudgetEntryCommand(string UserId, Guid EntryId);
