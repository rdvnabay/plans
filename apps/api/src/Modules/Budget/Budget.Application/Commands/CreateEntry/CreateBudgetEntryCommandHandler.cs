using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

public sealed class CreateBudgetEntryCommandHandler
{
    private readonly IBudgetRepository _repository;
    private readonly IBudgetUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal CreateBudgetEntryCommandHandler(
        IBudgetRepository repository,
        IBudgetUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task<BudgetEntryDto> HandleAsync(
        CreateBudgetEntryCommand command,
        CancellationToken cancellationToken = default)
    {
        var scope = BudgetEnumMapping.ToDomainScope(command.Scope);
        var type = BudgetEnumMapping.ToDomainEntryType(command.Type);

        var entry = BudgetEntry.Create(
            Guid.CreateVersion7(),
            command.UserId,
            scope,
            type,
            command.Amount,
            command.Category,
            command.Description,
            command.EntryDate,
            command.MemberName,
            _timeProvider.GetUtcNow().UtcDateTime);

        _repository.Add(entry);
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        return BudgetEntryMapper.ToDto(entry);
    }
}
