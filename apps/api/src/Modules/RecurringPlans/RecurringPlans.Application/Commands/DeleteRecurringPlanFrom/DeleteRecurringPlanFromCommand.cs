namespace PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;

public sealed record DeleteRecurringPlanFromCommand(string UserId, Guid PlanId, DateOnly? From);
