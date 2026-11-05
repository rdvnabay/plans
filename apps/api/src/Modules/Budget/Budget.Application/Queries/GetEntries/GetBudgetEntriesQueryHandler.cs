using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;

namespace PersonalHub.Modules.Budget.Application.Queries.GetEntries;

public sealed class GetBudgetEntriesQueryHandler
{
    private readonly IBudgetRepository _repository;

    internal GetBudgetEntriesQueryHandler(IBudgetRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<BudgetEntryDto>> HandleAsync(
        GetBudgetEntriesQuery query,
        CancellationToken cancellationToken = default)
    {
        var scope = BudgetEnumMapping.ToDomainScope(query.Scope);
        var entries = await _repository.GetMonthAsync(
            query.UserId,
            scope,
            query.From,
            query.To,
            cancellationToken).ConfigureAwait(false);

        return entries.Select(BudgetEntryMapper.ToDto).ToArray();
    }
}
