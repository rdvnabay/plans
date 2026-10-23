using PersonalHub.Application.Modules.RecurringPlans.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Mapping;

namespace PersonalHub.Application.Modules.RecurringPlans.Queries.GetRecurringPlans;

public sealed class GetRecurringPlansQueryHandler(IRecurringPlanRepository recurringPlans)
{
    public async Task<IReadOnlyList<RecurringPlanDto>> HandleAsync(GetRecurringPlansQuery query, CancellationToken cancellationToken = default) =>
        (await recurringPlans.ListAsync(query.UserId, cancellationToken)).Select(RecurringPlanMapper.ToDto).ToList();
}
