using PersonalHub.Modules.RecurringPlans.Application.Inputs;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;

internal sealed record UpdateRecurringPlanFromCommand(string UserId, Guid PlanId, DateOnly? From, UpdateRecurringPlanInput Request);
