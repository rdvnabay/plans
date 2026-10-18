namespace PersonalHub.Application.Modules.Budget.Commands.DeleteEntry;

public sealed record DeleteBudgetEntryCommand(string UserId, Guid EntryId);
