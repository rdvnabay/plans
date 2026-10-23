using PersonalHub.Modules.Budget.Application.Commands.CreateEntry;
using PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;
using PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Queries.GetEntries;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application;

internal sealed class BudgetApplicationService(
    CreateBudgetEntryCommandHandler createHandler,
    UpdateBudgetEntryCommandHandler updateHandler,
    DeleteBudgetEntryCommandHandler deleteHandler,
    GetBudgetEntriesQueryHandler queryHandler) : IBudgetApplicationService
{
    public Task<IReadOnlyList<BudgetEntryDto>> GetMonthAsync(string userId, BudgetScope scope, DateOnly from, DateOnly through, CancellationToken cancellationToken = default) =>
        queryHandler.HandleAsync(new GetBudgetEntriesQuery(userId, scope, from, through), cancellationToken);

    public Task<BudgetEntryDto> CreateAsync(string userId, BudgetEntryData data, CancellationToken cancellationToken = default) =>
        createHandler.HandleAsync(new CreateBudgetEntryCommand(userId, data.Scope, data.Type, data.Amount,
            data.Category, data.Description, data.EntryDate, data.MemberName), cancellationToken);

    public Task<BudgetEntryDto> UpdateAsync(string userId, Guid entryId, BudgetEntryData data, CancellationToken cancellationToken = default) =>
        updateHandler.HandleAsync(new UpdateBudgetEntryCommand(userId, entryId, data.Scope, data.Type, data.Amount,
            data.Category, data.Description, data.EntryDate, data.MemberName), cancellationToken);

    public Task DeleteAsync(string userId, Guid entryId, CancellationToken cancellationToken = default) =>
        deleteHandler.HandleAsync(new DeleteBudgetEntryCommand(userId, entryId), cancellationToken);
}
