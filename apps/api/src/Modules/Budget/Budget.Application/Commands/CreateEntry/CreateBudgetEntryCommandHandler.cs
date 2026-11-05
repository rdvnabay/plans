using FluentValidation;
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
    private readonly IValidator<CreateBudgetEntryCommand> _validator;

    internal CreateBudgetEntryCommandHandler(
        IBudgetRepository repository,
        IBudgetUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IValidator<CreateBudgetEntryCommand> validator)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _validator = validator;
    }

    public async Task<BudgetEntryDto> HandleAsync(
        CreateBudgetEntryCommand command,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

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
