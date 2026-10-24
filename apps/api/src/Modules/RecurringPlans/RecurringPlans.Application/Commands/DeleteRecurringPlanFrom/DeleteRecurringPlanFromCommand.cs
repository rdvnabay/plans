namespace PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;

internal sealed record DeleteRecurringPlanFromCommand(string UserId, Guid PlanId, DateOnly? From);
