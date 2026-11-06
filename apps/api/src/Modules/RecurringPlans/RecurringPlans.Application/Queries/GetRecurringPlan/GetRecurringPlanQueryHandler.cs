using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;

internal sealed class GetRecurringPlanQueryHandler(
    IRecurringPlanRepository recurringPlans) : IQueryHandler<GetRecurringPlanQuery, RecurringPlanDto>
{
    public async Task<RecurringPlanDto> HandleAsync(
        GetRecurringPlanQuery query,
        CancellationToken cancellationToken = default)
    {
        var plan = await recurringPlans.GetAsync(
            query.UserId,
            new RecurringPlanId(query.PlanId),
            cancellationToken)
            ?? throw new UseCaseException(RecurringPlansErrors.RecurringPlanNotFound);

        return RecurringPlanMapper.ToDto(plan);
    }
}
