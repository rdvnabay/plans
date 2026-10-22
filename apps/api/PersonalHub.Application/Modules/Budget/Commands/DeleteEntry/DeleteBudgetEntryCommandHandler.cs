using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Budget.Abstractions;

namespace PersonalHub.Application.Modules.Budget.Commands.DeleteEntry;

public sealed class DeleteBudgetEntryCommandHandler(IBudgetRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteBudgetEntryCommand command, CancellationToken cancellationToken = default)
    {
        var entry = await repository.GetOwnedAsync(command.EntryId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException("Budget entry was not found.");
        repository.Remove(entry);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
