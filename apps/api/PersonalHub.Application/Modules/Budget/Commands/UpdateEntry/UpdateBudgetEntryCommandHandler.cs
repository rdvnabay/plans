using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Budget.Abstractions;
using PersonalHub.Application.Modules.Budget.Contracts;
using PersonalHub.Domain.Budget;

namespace PersonalHub.Application.Modules.Budget.Commands.UpdateEntry;

public sealed class UpdateBudgetEntryCommandHandler(
    IBudgetRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<BudgetEntryDto> HandleAsync(
        UpdateBudgetEntryCommand command,
        CancellationToken cancellationToken = default)
    {
        var entry = await repository.GetOwnedAsync(command.EntryId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException("Budget entry was not found.");

        var request = command.Request;
        entry.UpdateDetails(
            request.Scope,
            request.Type,
            request.Amount,
            request.Category,
            request.Description,
            request.EntryDate,
            request.MemberName,
            timeProvider.GetUtcNow().UtcDateTime);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ToDto(entry);
    }

    private static BudgetEntryDto ToDto(BudgetEntry entry) => new(
        entry.Id,
        entry.Scope,
        entry.Type,
        entry.Amount,
        entry.Category,
        entry.Description,
        entry.EntryDate,
        entry.MemberName,
        entry.CreatedAt,
        entry.UpdatedAt);
}
