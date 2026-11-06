using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;

public sealed record CreateRecurringPlanCommand(
    string UserId,
    CreateRecurringPlanInput Request) : ICommand<RecurringPlanChangeDto>;
