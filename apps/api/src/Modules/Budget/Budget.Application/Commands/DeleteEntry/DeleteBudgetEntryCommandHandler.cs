using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Domain.Abstractions;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;

internal sealed class DeleteBudgetEntryCommandHandler(
    IBudgetRepository repository,
    IBudgetUnitOfWork unitOfWork
) : ICommandHandler<DeleteBudgetEntryCommand>
{
    public async Task HandleAsync(
        DeleteBudgetEntryCommand command,
        CancellationToken cancellationToken = default
    )
    {
        var entry = await repository.GetOwnedAsync(
            new BudgetEntryId(command.EntryId),
            command.UserId,
            cancellationToken
        );

        if (entry is null)
        {
            throw new UseCaseException(BudgetErrors.EntryNotFound);
        }

        repository.Remove(entry);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
