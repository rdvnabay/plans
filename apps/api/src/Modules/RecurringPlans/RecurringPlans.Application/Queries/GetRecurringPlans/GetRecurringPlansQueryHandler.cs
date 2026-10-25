using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;

namespace PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlans;

public sealed class GetRecurringPlansQueryHandler
{
    private readonly IRecurringPlanRepository _recurringPlans;

    internal GetRecurringPlansQueryHandler(IRecurringPlanRepository recurringPlans)
    {
        _recurringPlans = recurringPlans;
    }
    public async Task<IReadOnlyList<RecurringPlanDto>> HandleAsync(GetRecurringPlansQuery query, CancellationToken cancellationToken = default) =>
        (await _recurringPlans.ListAsync(query.UserId, cancellationToken)).Select(RecurringPlanMapper.ToDto).ToList();
}
