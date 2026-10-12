using PersonalHub.Application.Modules.Budget;

namespace PersonalHub.Application.Modules.Budget.DeleteEntry;

public sealed class DeleteBudgetEntryCommandHandler(IBudgetRepository repository)
{
    public async Task HandleAsync(DeleteBudgetEntryCommand command, CancellationToken cancellationToken = default)
    {
        var entry = await repository.GetOwnedAsync(command.EntryId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException("Budget entry was not found.");
        await repository.DeleteAsync(entry, cancellationToken);
    }
}
