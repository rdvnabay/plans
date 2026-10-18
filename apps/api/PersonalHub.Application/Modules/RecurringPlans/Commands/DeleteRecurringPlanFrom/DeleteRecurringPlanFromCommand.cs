namespace PersonalHub.Application.Modules.RecurringPlans.Commands.DeleteRecurringPlanFrom;

public sealed record DeleteRecurringPlanFromCommand(string UserId, Guid PlanId, DateOnly? From);
