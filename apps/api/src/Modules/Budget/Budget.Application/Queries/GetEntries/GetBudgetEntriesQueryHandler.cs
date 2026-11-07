using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Mapping;
using PersonalHub.Modules.Budget.Domain.Abstractions;

namespace PersonalHub.Modules.Budget.Application.Queries.GetEntries;

internal sealed class GetBudgetEntriesQueryHandler(IBudgetRepository repository)
    : IQueryHandler<GetBudgetEntriesQuery, IReadOnlyList<BudgetEntryDto>>
{
    public async Task<IReadOnlyList<BudgetEntryDto>> HandleAsync(
        GetBudgetEntriesQuery query,
        CancellationToken cancellationToken = default
    )
    {
        var scope = BudgetEnumMapping.ToDomainScope(query.Scope);
        var entries = await repository.GetMonthAsync(
            query.UserId,
            scope,
            query.From,
            query.To,
            cancellationToken
        );

        return entries.Select(BudgetEntryMapper.ToDto).ToArray();
    }
}
