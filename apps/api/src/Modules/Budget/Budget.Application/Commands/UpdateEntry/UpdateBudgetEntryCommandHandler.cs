using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;

internal sealed class UpdateBudgetEntryCommandHandler(
    IBudgetRepository repository,
    IBudgetUnitOfWork unitOfWork,
    TimeProvider timeProvider
) : ICommandHandler<UpdateBudgetEntryCommand, BudgetEntryDto>
{
    public async Task<BudgetEntryDto> HandleAsync(
        UpdateBudgetEntryCommand command,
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

        var scope = BudgetEnumMapping.ToDomainScope(command.Scope);
        var type = BudgetEnumMapping.ToDomainEntryType(command.Type);

        entry.UpdateDetails(
            scope,
            type,
            command.Amount,
            command.Category,
            command.Description,
            command.EntryDate,
            command.MemberName,
            timeProvider.GetUtcNow().UtcDateTime
        );

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return BudgetEntryMapper.ToDto(entry);
    }
}
