using PersonalHub.Application.Interfaces;

namespace PersonalHub.Application.Modules.Budget.DeleteEntry;

public sealed class DeleteBudgetEntryCommandHandler(IBudgetRepository repository)
{
    public async Task HandleAsync(DeleteBudgetEntryCommand command, CancellationToken cancellationToken = default)
    {
        var entry = await repository.GetByIdAsync(command.EntryId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException("Budget entry was not found.");
        await repository.DeleteAsync(entry, cancellationToken);
    }
}
