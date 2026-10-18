namespace PersonalHub.Application.Modules.RecurringPlans.Queries.GetRecurringPlan;

public sealed class GetRecurringPlanQueryHandler(IRecurringPlanRepository recurringPlans)
{
    public async Task<RecurringPlanDto> HandleAsync(GetRecurringPlanQuery query, CancellationToken cancellationToken = default)
    {
        var plan = await recurringPlans.GetAsync(query.UserId, query.PlanId, cancellationToken)
            ?? throw new KeyNotFoundException("Tekrarlayan plan bulunamadı.");
        return RecurringPlanMapper.ToDto(plan);
    }
}
