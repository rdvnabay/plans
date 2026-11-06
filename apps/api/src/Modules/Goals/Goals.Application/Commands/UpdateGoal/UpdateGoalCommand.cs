using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;

public sealed record UpdateGoalCommand(
    string UserId,
    Guid GoalId,
    string Title,
    string PeriodType,
    int TargetMinutes) : ICommand<GoalDto>;
