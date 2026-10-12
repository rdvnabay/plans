using PersonalHub.Application.Modules.Budget;
using PersonalHub.Application.Modules.Budget.Contracts;

namespace PersonalHub.Application.Modules.Budget.GetEntries;

public sealed class GetBudgetEntriesQueryHandler(IBudgetRepository repository)
{
    public async Task<IReadOnlyList<BudgetEntryDto>> HandleAsync(GetBudgetEntriesQuery query, CancellationToken cancellationToken = default)
    {
        var entries = await repository.GetMonthAsync(query.UserId, query.Scope, query.From, query.To, cancellationToken);
        return entries.Select(entry => new BudgetEntryDto(entry.Id, entry.Scope, entry.Type, entry.Amount, entry.Category,
            entry.Description, entry.EntryDate, entry.MemberName, entry.CreatedAt, entry.UpdatedAt)).ToArray();
    }
}
