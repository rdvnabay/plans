using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;

public sealed record DeleteGoalCommand(string UserId, Guid GoalId) : ICommand;
