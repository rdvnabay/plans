using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;

public sealed record UpdateRecurringPlanFromCommand(
    string UserId,
    Guid PlanId,
    DateOnly? From,
    UpdateRecurringPlanInput Request) : ICommand<RecurringPlanChangeDto>;
