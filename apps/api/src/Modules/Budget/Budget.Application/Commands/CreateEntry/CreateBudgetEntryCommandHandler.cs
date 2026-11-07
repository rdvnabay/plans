using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

internal sealed class CreateBudgetEntryCommandHandler(
    IBudgetRepository repository,
    IBudgetUnitOfWork unitOfWork,
    TimeProvider timeProvider
) : ICommandHandler<CreateBudgetEntryCommand, BudgetEntryDto>
{
    public async Task<BudgetEntryDto> HandleAsync(
        CreateBudgetEntryCommand command,
        CancellationToken cancellationToken = default
    )
    {
        var scope = BudgetEnumMapping.ToDomainScope(command.Scope);
        var type = BudgetEnumMapping.ToDomainEntryType(command.Type);

        var entry = BudgetEntry.Create(
            BudgetEntryId.New(),
            command.UserId,
            scope,
            type,
            command.Amount,
            command.Category,
            command.Description,
            command.EntryDate,
            command.MemberName,
            timeProvider.GetUtcNow().UtcDateTime
        );

        repository.Add(entry);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return BudgetEntryMapper.ToDto(entry);
    }
}
