using PersonalHub.Application.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.UpdateRecurringPlanFrom;

public sealed record UpdateRecurringPlanFromCommand(string UserId, Guid PlanId, DateOnly? From, UpdateRecurringPlanRequest Request);
