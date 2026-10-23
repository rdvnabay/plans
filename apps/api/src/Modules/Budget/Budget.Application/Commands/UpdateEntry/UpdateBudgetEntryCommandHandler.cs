using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;

internal sealed class UpdateBudgetEntryCommandHandler(IBudgetRepository repository, IBudgetUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<BudgetEntryDto> HandleAsync(UpdateBudgetEntryCommand command, CancellationToken cancellationToken = default)
    {
        var entry = await repository.GetOwnedAsync(command.EntryId, command.UserId, cancellationToken).ConfigureAwait(false)
            ?? throw new KeyNotFoundException("Budget entry was not found.");
        entry.UpdateDetails(command.Scope, command.Type, command.Amount, command.Category, command.Description,
            command.EntryDate, command.MemberName, timeProvider.GetUtcNow().UtcDateTime);
        await unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return BudgetEntryMapper.ToDto(entry);
    }
}
