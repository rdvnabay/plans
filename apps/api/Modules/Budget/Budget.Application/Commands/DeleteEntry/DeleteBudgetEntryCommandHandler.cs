using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Domain.Abstractions;

namespace PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;

internal sealed class DeleteBudgetEntryCommandHandler(IBudgetRepository repository, IBudgetUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteBudgetEntryCommand command, CancellationToken cancellationToken = default)
    {
        var entry = await repository.GetOwnedAsync(command.EntryId, command.UserId, cancellationToken).ConfigureAwait(false)
            ?? throw new KeyNotFoundException("Budget entry was not found.");
        repository.Remove(entry);
        await unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }
}
