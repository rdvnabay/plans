using PersonalHub.Application.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.CreateRecurringPlan;

public sealed record CreateRecurringPlanCommand(string UserId, CreateRecurringPlanRequest Request);
