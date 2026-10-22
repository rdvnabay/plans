using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Budget.Abstractions;
using PersonalHub.Application.Modules.Budget.Contracts;
using PersonalHub.Domain.Budget;

namespace PersonalHub.Application.Modules.Budget.Commands.CreateEntry;

public sealed class CreateBudgetEntryCommandHandler(
    IBudgetRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<BudgetEntryDto> HandleAsync(
        CreateBudgetEntryCommand command,
        CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var entry = BudgetEntry.Create(
            command.UserId,
            request.Scope,
            request.Type,
            request.Amount,
            request.Category,
            request.Description,
            request.EntryDate,
            request.MemberName,
            timeProvider.GetUtcNow().UtcDateTime);

        repository.Add(entry);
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
