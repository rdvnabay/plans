using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Budget.SaveEntry;

public sealed class SaveBudgetEntryCommandHandler(IBudgetRepository repository, TimeProvider timeProvider)
{
    public async Task<BudgetEntryDto> HandleAsync(SaveBudgetEntryCommand command, CancellationToken cancellationToken = default)
    {
        var isNew = command.EntryId is null;
        var entry = isNew
            ? BudgetEntry.Create(command.UserId, command.Request.Scope, command.Request.Type, command.Request.Amount,
                command.Request.Category, command.Request.Description, command.Request.EntryDate, command.Request.MemberName,
                timeProvider.GetUtcNow().UtcDateTime)
            : await repository.GetByIdAsync(command.EntryId!.Value, command.UserId, cancellationToken)
                ?? throw new KeyNotFoundException("Budget entry was not found.");

        if (!isNew)
            entry.Update(command.Request.Scope, command.Request.Type, command.Request.Amount, command.Request.Category,
                command.Request.Description, command.Request.EntryDate, command.Request.MemberName, timeProvider.GetUtcNow().UtcDateTime);

        await repository.SaveAsync(entry, isNew, cancellationToken);
        return new BudgetEntryDto(entry.Id, entry.Scope, entry.Type, entry.Amount, entry.Category, entry.Description,
            entry.EntryDate, entry.MemberName, entry.CreatedAt, entry.UpdatedAt);
    }
}
