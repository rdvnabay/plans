using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;

public sealed record GetRecurringPlanQuery(string UserId, Guid PlanId) : IQuery<RecurringPlanDto>;
