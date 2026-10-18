namespace PersonalHub.Application.Modules.RecurringPlans.Queries.GetRecurringPlans;

public sealed class GetRecurringPlansQueryHandler(IRecurringPlanRepository recurringPlans)
{
    public async Task<IReadOnlyList<RecurringPlanDto>> HandleAsync(GetRecurringPlansQuery query, CancellationToken cancellationToken = default) =>
        (await recurringPlans.ListAsync(query.UserId, cancellationToken)).Select(RecurringPlanMapper.ToDto).ToList();
}
