namespace PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;

public sealed record DeleteBudgetEntryCommand(string UserId, Guid EntryId);
