using FluentValidation;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;

namespace PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;

public sealed class UpdateBudgetEntryCommandHandler
{
    private readonly IBudgetRepository _repository;
    private readonly IBudgetUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IValidator<UpdateBudgetEntryCommand> _validator;

    internal UpdateBudgetEntryCommandHandler(
        IBudgetRepository repository,
        IBudgetUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IValidator<UpdateBudgetEntryCommand> validator)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _validator = validator;
    }

    public async Task<BudgetEntryDto> HandleAsync(
        UpdateBudgetEntryCommand command,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var entry = await _repository.GetOwnedAsync(
            command.EntryId,
            command.UserId,
            cancellationToken).ConfigureAwait(false);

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
            _timeProvider.GetUtcNow().UtcDateTime);

        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        return BudgetEntryMapper.ToDto(entry);
    }
}
