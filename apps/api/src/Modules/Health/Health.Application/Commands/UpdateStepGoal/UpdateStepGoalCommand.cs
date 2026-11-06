using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Health.Application.Commands.UpdateStepGoal;

public sealed record UpdateStepGoalCommand(string UserId, int StepGoal) : ICommand<int>;
