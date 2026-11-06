using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlans;

public sealed record GetRecurringPlansQuery(string UserId) : IQuery<IReadOnlyList<RecurringPlanDto>>;
