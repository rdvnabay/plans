using PersonalHub.Modules.RecurringPlans.Application.Inputs;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;

internal sealed record CreateRecurringPlanCommand(string UserId, CreateRecurringPlanInput Request);
