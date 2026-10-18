using PersonalHub.Application.Modules.Budget.Abstractions;

namespace PersonalHub.Application.Modules.Budget.Commands.DeleteEntry;

public sealed class DeleteBudgetEntryCommandHandler(IBudgetRepository repository)
{
    public async Task HandleAsync(DeleteBudgetEntryCommand command, CancellationToken cancellationToken = default)
    {
        var entry = await repository.GetOwnedAsync(command.EntryId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException("Budget entry was not found.");
        await repository.DeleteAsync(entry, cancellationToken);
    }
}
