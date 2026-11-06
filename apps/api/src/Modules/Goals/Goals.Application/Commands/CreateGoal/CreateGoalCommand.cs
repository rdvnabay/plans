using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Application.Commands.CreateGoal;

public sealed record CreateGoalCommand(
    string UserId,
    string ModuleKey,
    string Title,
    string PeriodType,
    int TargetMinutes) : ICommand<GoalDto>;
