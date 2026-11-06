using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;

namespace PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;

internal sealed class GetRecurringPlanQueryHandler(
    IRecurringPlanRepository recurringPlans) : IQueryHandler<GetRecurringPlanQuery, RecurringPlanDto>
{
    public async Task<RecurringPlanDto> HandleAsync(
        GetRecurringPlanQuery query,
        CancellationToken cancellationToken = default)
    {
        var plan = await recurringPlans.GetAsync(query.UserId, query.PlanId, cancellationToken)
            ?? throw new UseCaseException(RecurringPlansErrors.RecurringPlanNotFound);

        return RecurringPlanMapper.ToDto(plan);
    }
}
