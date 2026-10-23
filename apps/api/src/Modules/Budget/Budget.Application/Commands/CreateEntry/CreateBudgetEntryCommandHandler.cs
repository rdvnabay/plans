using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

internal sealed class CreateBudgetEntryCommandHandler(IBudgetRepository repository, IBudgetUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<BudgetEntryDto> HandleAsync(CreateBudgetEntryCommand command, CancellationToken cancellationToken = default)
    {
        var entry = BudgetEntry.Create(command.UserId, command.Scope, command.Type, command.Amount,
            command.Category, command.Description, command.EntryDate, command.MemberName,
            timeProvider.GetUtcNow().UtcDateTime);
        repository.Add(entry);
        await unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return BudgetEntryMapper.ToDto(entry);
    }
}
