using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;

namespace PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;

public sealed class GetRecurringPlanQueryHandler
{
    private readonly IRecurringPlanRepository _recurringPlans;

    internal GetRecurringPlanQueryHandler(IRecurringPlanRepository recurringPlans)
    {
        _recurringPlans = recurringPlans;
    }
    public async Task<RecurringPlanDto> HandleAsync(GetRecurringPlanQuery query, CancellationToken cancellationToken = default)
    {
        var plan = await _recurringPlans.GetAsync(query.UserId, query.PlanId, cancellationToken)
            ?? throw new KeyNotFoundException("Tekrarlayan plan bulunamadı.");
        return RecurringPlanMapper.ToDto(plan);
    }
}
