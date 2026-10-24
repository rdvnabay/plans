namespace PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;

internal sealed record GetRecurringPlanQuery(string UserId, Guid PlanId);
