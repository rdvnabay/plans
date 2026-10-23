using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;

namespace PersonalHub.Modules.Budget.Application.Queries.GetEntries;

internal sealed class GetBudgetEntriesQueryHandler(IBudgetRepository repository)
{
    public async Task<IReadOnlyList<BudgetEntryDto>> HandleAsync(GetBudgetEntriesQuery query, CancellationToken cancellationToken = default)
    {
        var entries = await repository.GetMonthAsync(query.UserId, query.Scope, query.From, query.To, cancellationToken).ConfigureAwait(false);
        return entries.Select(BudgetEntryMapper.ToDto).ToArray();
    }
}
