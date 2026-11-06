using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;

public sealed record DeleteRecurringPlanFromCommand(
    string UserId,
    Guid PlanId,
    DateOnly? From) : ICommand<RecurringPlanChangeDto>;
