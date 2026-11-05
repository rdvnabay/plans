using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Domain.Abstractions;

namespace PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;

public sealed class DeleteBudgetEntryCommandHandler
{
    private readonly IBudgetRepository _repository;
    private readonly IBudgetUnitOfWork _unitOfWork;

    internal DeleteBudgetEntryCommandHandler(IBudgetRepository repository, IBudgetUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task HandleAsync(
        DeleteBudgetEntryCommand command,
        CancellationToken cancellationToken = default)
    {
        var entry = await _repository.GetOwnedAsync(
            command.EntryId,
            command.UserId,
            cancellationToken).ConfigureAwait(false);

        if (entry is null)
        {
            throw new UseCaseException(BudgetErrors.EntryNotFound);
        }

        _repository.Remove(entry);
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }
}
