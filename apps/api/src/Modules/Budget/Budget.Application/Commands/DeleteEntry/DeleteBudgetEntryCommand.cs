namespace PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;

internal sealed record DeleteBudgetEntryCommand(string UserId, Guid EntryId);
