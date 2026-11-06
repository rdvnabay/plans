using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;

namespace PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlans;

internal sealed class GetRecurringPlansQueryHandler(
    IRecurringPlanRepository recurringPlans) : IQueryHandler<GetRecurringPlansQuery, IReadOnlyList<RecurringPlanDto>>
{
    public async Task<IReadOnlyList<RecurringPlanDto>> HandleAsync(
        GetRecurringPlansQuery query,
        CancellationToken cancellationToken = default) =>
        (await recurringPlans.ListAsync(query.UserId, cancellationToken))
            .Select(RecurringPlanMapper.ToDto)
            .ToList();
}
